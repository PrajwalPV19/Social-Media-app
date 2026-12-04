"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { BookOpen, Loader2, PenLine, UserPlus, Users } from "lucide-react";
import PostCard from "@/components/posts/PostCard";
import { useAuth } from "@/contexts/AuthContext";
import { estimateReadingTime } from "@/lib/utils";
import type { Post, PostSummary, UserProfile } from "@/types";
import type { User } from "firebase/auth";

interface PublicProfile extends Omit<Partial<UserProfile>, "createdAt" | "updatedAt"> {
  uid: string;
  username: string;
  displayName: string;
  publicationCount: number;
  followerCount: number;
  followingCount: number;
}

interface PublicProfileData {
  profile: PublicProfile;
  posts: PostSummary[];
  following: boolean;
}

async function fetchPublicProfile(
  username: string,
  user: User | null
): Promise<PublicProfileData> {
  const profileResponse = await fetch(
    `/api/users?username=${encodeURIComponent(username)}`,
    { cache: "no-store" }
  );
  if (!profileResponse.ok) {
    throw new Error(
      profileResponse.status === 404
        ? "This writer could not be found."
        : "We couldn’t load this profile."
    );
  }
  const profileData = (await profileResponse.json()) as {
    profile: PublicProfile;
  };
  const nextProfile = profileData.profile;
  const postHeaders = user
    ? { Authorization: `Bearer ${await user.getIdToken()}` }
    : undefined;
  const [postResponse, followResponse] = await Promise.all([
    fetch(`/api/users/${nextProfile.uid}/posts`, { cache: "no-store" }),
    user && user.uid !== nextProfile.uid
      ? fetch(`/api/users/${nextProfile.uid}/follow`, {
          headers: postHeaders,
          cache: "no-store",
        })
      : Promise.resolve(null),
  ]);
  if (!postResponse.ok) throw new Error("We couldn’t load this writer’s publications.");
  const postData = (await postResponse.json()) as { posts: Post[] };
  let following = false;
  if (followResponse?.ok) {
    const followData = (await followResponse.json()) as { following: boolean };
    following = followData.following;
  }
  return {
    profile: nextProfile,
    posts: postData.posts.map((post) => ({
      ...post,
      readingTimeMinutes: estimateReadingTime(post.content),
    })),
    following,
  };
}

function ProfileContent() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [following, setFollowing] = useState(false);
  const [loadedUsername, setLoadedUsername] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicProfile(username, user)
      .then((data) => {
        if (!active) return;
        setProfile(data.profile);
        setPosts(data.posts);
        setFollowing(data.following);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Something went wrong.");
      })
      .finally(() => {
        if (active) setLoadedUsername(username);
      });
    return () => {
      active = false;
    };
  }, [username, user]);

  async function toggleFollow() {
    if (!user || !profile) {
      router.push("/login");
      return;
    }
    setWorking(true);
    setActionError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/users/${profile.uid}/follow`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await response.json()) as {
        following?: boolean;
        error?: string;
      };
      if (!response.ok || typeof data.following !== "boolean") {
        throw new Error(data.error ?? "Could not update your follow.");
      }
      setFollowing(data.following);
      setProfile((current) =>
        current
          ? {
              ...current,
              followerCount: current.followerCount + (data.following ? 1 : -1),
            }
          : current
      );
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Could not update your follow.");
    } finally {
      setWorking(false);
    }
  }

  if (loadedUsername !== username) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }

  if (!profile || error) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-sm text-red-600">{error || "Profile not found."}</p>
        <Link href="/explore" className="mt-5 inline-flex text-sm font-medium text-violet-700 hover:underline">
          Explore the community
        </Link>
      </main>
    );
  }

  const ownProfile = user?.uid === profile.uid;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
      <section className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {profile.photoURL ? (
            <Image
              src={profile.photoURL}
              alt=""
              width={104}
              height={104}
              unoptimized
              className="h-24 w-24 rounded-full object-cover ring-4 ring-violet-50 sm:h-28 sm:w-28"
            />
          ) : (
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-violet-100 text-3xl font-semibold text-violet-700 ring-4 ring-violet-50 sm:h-28 sm:w-28">
              {profile.displayName.charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm text-violet-700">@{profile.username}</p>
            <h1 className="mt-1 text-3xl font-semibold text-[#1a1a2e] sm:text-4xl">
              {profile.displayName}
            </h1>
            {profile.bio && (
              <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-gray-600">
                {profile.bio}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" /> {profile.publicationCount} publications
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" /> {profile.followerCount} followers
              </span>
              <span>{profile.followingCount} following</span>
            </div>
          </div>
          {ownProfile ? (
            <Link
              href="/settings"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:border-violet-300 hover:text-violet-700"
            >
              <PenLine className="h-4 w-4" /> Edit profile
            </Link>
          ) : (
            <button
              type="button"
              onClick={toggleFollow}
              disabled={working}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-50 ${
                following
                  ? "border border-gray-200 bg-white text-gray-700 hover:border-red-200 hover:text-red-600"
                  : "bg-violet-700 text-white hover:bg-violet-800"
              }`}
            >
              {working ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {following ? "Following" : "Follow"}
            </button>
          )}
        </div>
        {actionError && <p role="alert" className="mt-4 text-sm text-red-600">{actionError}</p>}
      </section>

      <section className="mt-12">
        <div className="mb-4 flex items-end justify-between border-b border-gray-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700">
              The bookshelf
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#1a1a2e]">
              Publications
            </h2>
          </div>
          <span className="text-sm text-gray-400">{posts.length} total</span>
        </div>
        {posts.length > 0 ? (
          posts.map((post) => <PostCard key={post.id} post={post} showAuthor={false} />)
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">No publications yet.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
        </main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
