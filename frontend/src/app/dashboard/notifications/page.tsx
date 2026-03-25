"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { authApiClient } from "@/lib/api";

type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

const typeColors: Record<string, string> = {
  usage_warning: "bg-[var(--chart-4)]/15 text-[var(--chart-4)]",
  payment_failure: "bg-destructive/15 text-destructive",
  subscription_renewal: "bg-[var(--chart-2)]/15 text-[var(--chart-2)]",
  system_maintenance: "bg-[var(--chart-3)]/15 text-[var(--chart-3)]",
  account_alert: "bg-primary/15 text-primary",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await authApiClient.get("/notifications");
      setNotifications(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    try {
      await authApiClient.patch(`/notifications/${id}/read`);
      await load();
    } catch (e) {
      console.error(e);
      toast.error("Failed to mark notification as read");
    }
  };

  const markAllRead = async () => {
    try {
      await authApiClient.post("/notifications/read-all");
      await load();
      toast.success("All notifications marked as read");
    } catch (e) {
      console.error(e);
      toast.error("Failed to mark all as read");
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-8">
      <div className="panel-border rounded-[32px] p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-primary/80">Notifications</p>
            <h2 className="mt-4 text-3xl font-semibold text-white md:text-4xl">
              Stay informed
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55">
              Usage warnings, payment alerts, subscription updates, and system maintenance notices.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-2 rounded-full border border-white/8 px-4 py-2.5 text-sm text-white/55 transition hover:bg-white/[0.04] hover:text-white"
            >
              <CheckCheck className="h-4 w-4" /> Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {loading && <div className="text-sm text-white/45">Loading notifications...</div>}
        {!loading && notifications.length === 0 && (
          <div className="panel-border rounded-[28px] p-8 text-center">
            <Bell className="mx-auto h-8 w-8 text-white/20" />
            <p className="mt-4 text-sm text-white/45">No notifications yet. You&apos;re all caught up!</p>
          </div>
        )}
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`panel-border rounded-[20px] p-5 transition ${
              notif.is_read ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div className={`mt-0.5 shrink-0 rounded-full px-3 py-1 text-xs font-medium ${typeColors[notif.type] ?? "bg-white/10 text-white/60"}`}>
                  {notif.type.replace(/_/g, " ")}
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-white">{notif.title}</h3>
                  <p className="mt-1 text-sm text-white/55">{notif.message}</p>
                  <p className="mt-2 text-xs text-white/30">{new Date(notif.created_at).toLocaleString()}</p>
                </div>
              </div>
              {!notif.is_read && (
                <button
                  onClick={() => markRead(notif.id)}
                  className="shrink-0 rounded-lg border border-white/8 px-3 py-1.5 text-xs text-white/45 transition hover:bg-white/[0.04] hover:text-white"
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
