import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SupplierSubmissionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <main className="admin-page"><h1>Administrator sign-in required</h1><Link href="/sign-in">Log in</Link></main>;
  const { data: role } = await supabase.rpc("current_role");
  if (role !== "admin") return <main className="admin-page"><h1>Access restricted</h1><p>Only ADICo administrators can review supplier product submissions.</p></main>;
  const { data: rows, error } = await supabase.from("supplier_product_submissions").select("id,supplier_user_id,supplier_country_code,name,sku,category,description,specifications,image_path,suggested_currency,wholesale_price,status,admin_notes,created_at").order("created_at",{ascending:false}).limit(200);
  const items = await Promise.all((rows ?? []).map(async row => {
    const image = row.image_path ? await supabase.storage.from("supplier-submissions").createSignedUrl(row.image_path, 300) : null;
    return { ...row, imageUrl: image?.data?.signedUrl ?? null };
  }));
  return <main className="admin-page"><Link href="/admin/inventory">← Administration</Link><p className="eyebrow">Central administration</p><h1>Local supplier product review</h1>
    <p>Each supplier may supply products only in their verified home country. On approval, the product is priced and published only to that local market. Confirm local regulatory compliance and market readiness before approving.</p>
    {error && <p role="alert">Submissions could not be loaded. Check database permissions.</p>}
    {!items.length ? <p>No supplier products are awaiting review.</p> : items.map(item=><section className="inventory-panel" key={item.id}>
      <h2>{item.name}</h2><p><strong>Supplier account:</strong> {item.supplier_user_id}</p><p><strong>SKU:</strong> {item.sku} · <strong>Category:</strong> {item.category} · <strong>Status:</strong> {item.status.replaceAll("_"," ")}</p>
      <p><strong>Supplier's local market:</strong> {item.supplier_country_code ? new Intl.DisplayNames(["en"],{type:"region"}).of(item.supplier_country_code) : "Country not verified — do not approve"}</p>
      {item.imageUrl && <img src={item.imageUrl} alt={"Submitted product: "+item.name} style={{maxWidth:220,maxHeight:220,objectFit:"contain"}}/>}
      <p>{item.description || "No description supplied."}</p><p><strong>Specifications:</strong> {item.specifications || "Not supplied."}</p>
      <p><strong>Supplier wholesale price:</strong> {item.wholesale_price === null ? "Not supplied (legacy submission)" : item.wholesale_price+" "+item.suggested_currency}</p>
      {item.admin_notes && <p><strong>Previous feedback:</strong> {item.admin_notes}</p>}
      <form action="/api/admin/supplier-submissions" method="post" className="inventory-form">
        <input type="hidden" name="submission_id" value={item.id}/>
        <label>Administrator feedback<textarea name="admin_notes" defaultValue={item.admin_notes??""} rows={2} maxLength={2000}/></label>
        <div className="wide" style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <button name="action" value="review">Mark under review</button>
          <button name="action" value="changes">Request changes</button>
          <button name="action" value="reject">Reject</button>
          <button name="action" value="approve" disabled={!item.supplier_country_code}>Approve, price and publish locally</button>
        </div>
      </form>
    </section>)}
  </main>;
}
