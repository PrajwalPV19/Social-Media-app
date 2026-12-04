"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

function ProfileSettingsForm({
  user,
  initialDisplayName,
  initialUsername,
  initialBio,
  initialPhotoURL,
}: {
  user: NonNullable<ReturnType<typeof useAuth>["user"]>;
  initialDisplayName: string;
  initialUsername: string;
  initialBio: string;
  initialPhotoURL: string;
}) {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [username, setUsername] = useState(initialUsername);
  const [bio, setBio] = useState(initialBio);
  const [photoURL, setPhotoURL] = useState(initialPhotoURL);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/users/${user.uid}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          displayName: displayName.trim(),
          username: username.trim().toLowerCase(),
          bio: bio.trim(),
          photoURL: photoURL.trim() || null,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        const detail = Array.isArray(data.error)
          ? "Please check your profile details."
          : data.error;
        throw new Error(detail ?? "Could not save your profile.");
      }
      await refreshProfile();
      router.push(`/profile/${username.trim().toLowerCase()}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-gray-100 bg-white p-6 sm:p-8">
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <label className="block">
        <span className="text-sm font-medium text-[#1a1a2e]">Display name</span>
        <input required maxLength={60} value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-[#1a1a2e]">Username</span>
        <div className="mt-1.5 flex items-center rounded-lg border border-gray-200 px-3.5 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-100">
          <span className="text-sm text-gray-400">@</span>
          <input required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={(event) => setUsername(event.target.value)} className="w-full border-0 px-2 py-2.5 text-sm outline-none" />
        </div>
      </label>
      <label className="block">
        <span className="text-sm font-medium text-[#1a1a2e]">About you</span>
        <textarea maxLength={500} rows={4} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="What are you reading, writing, or thinking about?" className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
        <span className="mt-1 block text-right text-xs text-gray-400">{bio.length}/500</span>
      </label>
      <label className="block">
        <span className="text-sm font-medium text-[#1a1a2e]">Profile photo URL</span>
        <input type="url" value={photoURL} onChange={(event) => setPhotoURL(event.target.value)} placeholder="https://…" className="mt-1.5 w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
      </label>
      <div className="flex items-center justify-between border-t border-gray-100 pt-5">
        <p className="text-sm text-gray-500">Email: {user.email}</p>
        <button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-violet-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-800 disabled:opacity-50">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save changes
        </button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);
  if (loading || !user || !profile) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-sm font-medium text-violet-700">Make it yours</p>
      <h1 className="mt-1 text-4xl font-semibold text-[#1a1a2e]">Profile settings</h1>
      <p className="mt-2 text-sm text-gray-500">Update how you show up in the QUILLORA community.</p>
      <ProfileSettingsForm
        key={profile.uid}
        user={user}
        initialDisplayName={profile.displayName}
        initialUsername={profile.username}
        initialBio={profile.bio ?? ""}
        initialPhotoURL={profile.photoURL ?? ""}
      />
    </main>
  );
}
