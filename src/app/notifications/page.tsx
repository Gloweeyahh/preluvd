import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

export default async function NotificationsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data, error } = await supabase
    .from("notifications")
    .select("id,type,title,body,read,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const items = (data ?? []) as Notification[];

  return (
    <main className="notifications-page">
      <div className="notifications-shell">
        <div className="account-heading">
          <div>
            <p className="section-kicker">YOUR PRELUVD</p>
            <h1>Notifications</h1>
            <p>Updates about your listings, orders and account.</p>
          </div>
          {items.some((item) => !item.read) && <span className="notification-unread-count">{items.filter((item) => !item.read).length} new</span>}
        </div>
        {error ? (
          <div className="account-empty"><p>We couldn’t load your notifications.</p><span>Please refresh and try again.</span></div>
        ) : items.length ? (
          <div className="notification-list">
            {items.map((item) => (
              <article className={`notification-card${item.read ? "" : " is-unread"}`} key={item.id}>
                <span className="notification-marker" aria-hidden="true">{item.type === "order" ? "♡" : "✦"}</span>
                <div>
                  <div className="notification-title-row"><h2>{item.title}</h2>{!item.read && <span>NEW</span>}</div>
                  <p>{item.body}</p>
                  <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</time>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="account-empty"><p>You’re all caught up.</p><span>When there’s news about your Preluvd activity, it’ll appear here.</span></div>
        )}
      </div>
    </main>
  );
}
