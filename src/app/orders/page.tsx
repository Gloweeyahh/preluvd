import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

type Order = {
  id: string; amount: number; status: string; created_at: string;
  listings: { title: string; listing_photos?: { url: string; is_cover: boolean | null }[] | null } | null;
};

export default async function OrdersPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const [{ data: purchases }, { data: sales }] = await Promise.all([
    supabase.from("orders").select("id,amount,status,created_at,listings(title,listing_photos(url,is_cover))").eq("buyer_id", user.id).order("created_at", { ascending: false }),
    supabase.from("orders").select("id,amount,status,created_at,listings(title,listing_photos(url,is_cover))").eq("seller_id", user.id).order("created_at", { ascending: false }),
  ]);
  const purchaseRows = (purchases ?? []) as unknown as Order[];
  const saleRows = (sales ?? []) as unknown as Order[];

  function OrderList({ rows, empty }: { rows: Order[]; empty: string }) {
    if (!rows.length) return <div className="account-empty"><p>{empty}</p><Link href="/search">Explore the marketplace ↗</Link></div>;
    return <div className="order-list">{rows.map((order) => {
      const image = order.listings?.listing_photos?.find((photo) => photo.is_cover)?.url ?? order.listings?.listing_photos?.[0]?.url;
      return <Link href={`/orders/${order.id}`} className="order-row" key={order.id}>
        {image ? <img src={image} alt="" /> : <div className="order-image-placeholder">P.</div>}
        <span className="order-main"><strong>{order.listings?.title ?? "Marketplace item"}</strong><small>Placed {new Date(order.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</small><small className="order-id">Order {order.id.slice(0, 8).toUpperCase()}</small></span>
        <span className="order-side"><strong>₦{Number(order.amount).toLocaleString("en-NG")}</strong><small className={`status-pill status-${order.status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{order.status.replaceAll("_", " ")}</small></span>
      </Link>;
    })}</div>;
  }

  return <main className="account-page"><div className="account-shell">
    <div className="account-heading"><p className="section-kicker">YOUR ACTIVITY</p><h1>Orders & sales</h1><p>Keep track of the pieces moving between good homes.</p></div>
    <section className="orders-section"><div className="orders-section-heading"><h2>Purchases</h2><span>{purchaseRows.length} orders</span></div><OrderList rows={purchaseRows} empty="You haven't purchased anything yet. Your next favourite piece is waiting." /></section>
    <section className="orders-section"><div className="orders-section-heading"><h2>Sales</h2><span>{saleRows.length} orders</span></div><OrderList rows={saleRows} empty="No sales yet. Your next chapter as a seller starts with a listing." /></section>
  </div></main>;
}
