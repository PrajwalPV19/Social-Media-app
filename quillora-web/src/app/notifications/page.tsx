"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, Loader2, MessageCircle, UserPlus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import type { AppNotification } from "@/types";

type NotificationItem = Omit<AppNotification, "createdAt"> & {
  createdAt?: { seconds?: number; _seconds?: number } | null;
  actorUsername?: string;
};

function notificationDate(notification: NotificationItem): Date | null {
  const seconds =
    notification.createdAt?.seconds ?? notification.createdAt?._seconds;
  return typeof seconds === "number" ? new Date(seconds * 1000) : null;
}

function notificationHref(notification: NotificationItem): string {
  if (notification.postId) return `/post/${notification.postId}`;
  if (notification.type === "follow") {
    return `/profile/${notification.actorUsername ?? notification.actorId}`;
  }
  return "/home";
}

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
    if (!user) return;
    let active = true;
    user
      .getIdToken()
      .then((token) =>
        fetch("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
      )
      .then(async (response) => {
        const data = (await response.json()) as {
          notifications?: NotificationItem[];
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Could not load notifications.");
        if (!active) return;
        setNotifications(data.notifications ?? []);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "Could not load notifications.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, router]);

  async function markAsRead(notificationId?: string) {
    if (!user) return;
    setWorking(true);
    setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          notificationId ? { notificationId } : { markAll: true }
        ),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update notifications.");
      setNotifications((current) =>
        current.map((item) =>
          !notificationId || item.id === notificationId
            ? { ...item, read: true }
            : item
        )
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update notifications.");
    } finally {
      setWorking(false);
    }
  }

  if (authLoading || (user && !loaded)) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </main>
    );
  }
  if (!user) return null;

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-700">Stay in the loop</p>
          <h1 className="mt-1 text-4xl font-semibold text-[#1a1a2e]">Notifications</h1>
          <p className="mt-2 text-sm text-gray-500">
            {unreadCount ? `${unreadCount} unread` : "You’re all caught up."}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => void markAsRead()}
            disabled={working}
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:border-violet-300 hover:text-violet-700 disabled:opacity-50"
          >
            <Check className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {notifications.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-gray-200 bg-white py-20 text-center">
          <Bell className="mx-auto h-10 w-10 text-gray-300" />
          <h2 className="mt-4 text-lg font-semibold text-[#1a1a2e]">No notifications yet</h2>
          <p className="mt-2 text-sm text-gray-500">When readers connect with your work, you’ll see it here.</p>
          <Link href="/explore" className="mt-5 inline-flex text-sm font-medium text-violet-700 hover:underline">
            Explore publications
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white">
          {notifications.map((notification) => {
            const date = notificationDate(notification);
            const isFollow = notification.type === "follow";
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-4 border-b border-gray-100 p-5 last:border-0 ${
                  notification.read ? "" : "bg-violet-50/50"
                }`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  isFollow ? "bg-blue-50 text-blue-700" : "bg-rose-50 text-rose-700"
                }`}>
                  {isFollow ? <UserPlus className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={notificationHref(notification)}
                    onClick={() => {
                      if (!notification.read) void markAsRead(notification.id);
                    }}
                    className="text-sm leading-6 text-gray-700 hover:text-violet-700"
                  >
                    <strong className="font-semibold text-[#1a1a2e]">{notification.actorName}</strong>{" "}
                    {isFollow
                      ? "started following you."
                      : notification.type === "like"
                        ? `liked your publication${notification.postTitle ? ` “${notification.postTitle}”` : ""}.`
                        : `responded to your publication${notification.postTitle ? ` “${notification.postTitle}”` : ""}.`}
                  </Link>
                  <p className="mt-1 text-xs text-gray-400">
                    {date ? date.toLocaleString() : "Recently"}
                  </p>
                </div>
                {!notification.read && (
                  <button
                    onClick={() => void markAsRead(notification.id)}
                    disabled={working}
                    className="text-xs font-medium text-violet-700 hover:underline"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
