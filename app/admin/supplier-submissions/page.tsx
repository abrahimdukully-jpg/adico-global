import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SupplierSubmissionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <main className="admin-page"><h1>Administrator sign-in required</h1><Link href="/sign-in">Log in</Link></main>;
  const { data: role } = await supabase.rpc("current_role");
  if (role !== "admin") return <main className="admin-page"><h1>Access restricted</h1><p>Only ADICo administrators can review supplier product submissions.</p></main>;
  const { data: rows, error } = await supabase.from("supplier_product_submissions").select("id,supplier_user_id,name,sku,category,description,specifications,image_path,suggested_currency,wholesale_price,suggested_available_countries,status,admin_notes,created_at").order("created_at",{ascending:false}).limit(200);
  const items = await Promise.all((rows ?? []).map(async row => {
    const image = row.image_path ? await supabase.storage.from("supplier-submissions").createSignedUrl(row.image_path, 300) : null;
    return { ...row, imageUrl: image?.data?.signedUrl ?? null };
  }));
  return <main className="admin-page"><Link href="/admin/inventory">← Administration</Link><p className="eyebrow">Central administration</p><h1>Supplier product review</h1>
    <p>On approval, ADICo assigns the final sale countries, calculates the retail price and publishes the product. Confirm compliance and local market readiness before approving.</p>
    {error && <p role="alert">Submissions could not be loaded. Check database permissions.</p>}
    {!items.length ? <p>No supplier products are awaiting review.</p> : items.map(item=><section className="inventory-panel" key={item.id}>
      <h2>{item.name}</h2><p><strong>Supplier account:</strong> {item.supplier_user_id}</p><p><strong>SKU:</strong> {item.sku} · <strong>Category:</strong> {item.category} · <strong>Status:</strong> {item.status.replaceAll("_"," ")}</p>
      {item.imageUrl && <img src={item.imageUrl} alt={"Submitted product: "+item.name} style={{maxWidth:220,maxHeight:220,objectFit:"contain"}}/>}
      <p>{item.description || "No description supplied."}</p><p><strong>Specifications:</strong> {item.specifications || "Not supplied."}</p>
      <p><strong>Supplier wholesale price:</strong> {item.wholesale_price === null ? "Not supplied (legacy submission)" : item.wholesale_price+" "+item.suggested_currency}</p>
      <form action="/api/admin/supplier-submissions" method="post" className="inventory-form">
        <input type="hidden" name="submission_id" value={item.id}/>
        <label>Countries where ADICo will offer this product for sale<input name="available_countries" defaultValue={(item.suggested_available_countries ?? []).join(", ")} placeholder="Liberia, Norway" maxLength={500}/><small>Comma-separated country names. Required before approval.</small></label>
        <label>Administrator feedback<textarea name="admin_notes" defaultValue={item.admin_notes??""} rows={2} maxLength={2000}/></label>
        <div className="wide" style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <button name="action" value="review">Mark under review</button>
          <button name="action" value="changes">Request changes</button>
          <button name="action" value="reject">Reject</button>
          <button name="action" value="approve">Approve, price and publish</button>
        </div>
      </form>
    </section>)}
  </main>;
}
