import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { signOut } from "@/app/auth/actions";
import { getAdminStatus } from "@/lib/authz";

export default async function ProfilePage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const adminStatus = await getAdminStatus(user.id);

  const [{ data: profile }, { count: listingCount }, { count: purchaseCount }, { count: salesCount }, { data: ratings }] = await Promise.all([
    supabase.from("profiles").select("username,full_name,avatar_url,delivery_address,is_seller,created_at").eq("id", user.id).maybeSingle(),
    supabase.from("listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("buyer_id", user.id),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("seller_id", user.id),
    supabase.from("ratings").select("score").eq("seller_id", user.id),
  ]);

  const name = profile?.full_name || profile?.username || user.email?.split("@")[0] || "Your account";
  const averageRating = ratings?.length ? (ratings.reduce((sum, rating) => sum + Number(rating.score), 0) / ratings.length).toFixed(1) : "—";
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <main className="account-page">
      <div className="account-shell">
        <div className="account-heading"><p className="section-kicker">YOUR PRELUVD</p><h1>Your account</h1><p>Everything you buy, sell and save, in one place.</p></div>
        <section className="profile-card">
          <div className="profile-identity">
            {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="profile-avatar" /> : <div className="profile-avatar profile-avatar-fallback">{initial}</div>}
            <div><p className="section-kicker">MEMBER ACCOUNT</p><h2>{name}</h2><p>{user.email}</p></div>
          </div>
          <div className="account-profile-actions">
            <Link href="/settings/bank" className="account-secondary-button">Payout settings ↗</Link>
            <form action={signOut}>
              <button type="submit" className="account-secondary-button">Sign out</button>
            </form>
          </div>
        </section>
        <section className="account-stat-grid" aria-label="Account activity">
          <div><span>YOUR LISTINGS</span><strong>{listingCount ?? 0}</strong></div>
          <div><span>YOUR PURCHASES</span><strong>{purchaseCount ?? 0}</strong></div>
          <div><span>YOUR SALES</span><strong>{salesCount ?? 0}</strong></div>
          <div><span>SELLER RATING</span><strong>{averageRating}{ratings?.length ? <small> / 5</small> : null}</strong></div>
        </section>
        <section className="account-links">
          <Link href="/orders"><span><strong>Orders & purchases</strong><small>Track purchases and delivery updates</small></span><b>↗</b></Link>
          <Link href="/seller"><span><strong>Your selling space</strong><small>Manage listings and sales activity</small></span><b>↗</b></Link>
          <Link href="/cart"><span><strong>Your shopping bag</strong><small>Pick up where you left off</small></span><b>↗</b></Link>
          <Link href="/notifications"><span><strong>Notifications</strong><small>Updates about your Preluvd activity</small></span><b>↗</b></Link>
          <Link href="/settings/bank"><span><strong>Payout details</strong><small>Bank and seller payment setup</small></span><b>↗</b></Link>
          {adminStatus === true && (
            <Link href="/admin"><span><strong>Listing review</strong><small>Approve or reject seller submissions</small></span><b>↗</b></Link>
          )}
          {adminStatus === null && (
            <p className="account-admin-error" role="alert">
              Admin access could not be checked. Refresh this page or open /admin directly.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
