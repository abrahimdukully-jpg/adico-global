import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SupplierProductsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <main className="admin-page"><h1>Supplier sign-in required</h1><Link href="/sign-in">Log in</Link></main>;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "supplier") return <main className="admin-page"><h1>Supplier access restricted</h1><p>This workspace is for authorised supplier accounts.</p></main>;
  const { data: submissions } = await supabase.from("supplier_product_submissions").select("id,name,sku,category,wholesale_price,suggested_currency,status,admin_notes,created_at").eq("supplier_user_id", user.id).order("created_at", { ascending: false });
  return <main className="admin-page">
    <Link href="/">← ADICo Global</Link><p className="eyebrow">Supplier workspace</p><h1>Submit products for ADICo review</h1>
    <p>Product information and photographs are private. Only your supplier account and authorised ADICo administrators can view your submissions. ADICo confirms the countries where each product will be offered before publication.</p>
    <section className="inventory-panel"><h2>New product submission</h2>
      <form action="/api/supplier/products" method="post" encType="multipart/form-data" className="inventory-form">
        <label>Product name<input name="name" required maxLength={160}/></label>
        <label>Supplier SKU / product code<input name="sku" required maxLength={64}/></label>
        <label>Category<input name="category" required maxLength={80} placeholder="Food, household, electronics…"/></label>
        <label>Suggested currency<select name="suggested_currency"><option>USD</option><option>LRD</option><option>NOK</option><option>EUR</option><option>GBP</option></select></label>
        <label>Wholesale price (required)<input name="wholesale_price" type="number" min="0" step="0.01" required/></label>
        <label className="wide">Suggested countries where this product can be sold<input name="available_countries" placeholder="Liberia, Norway" maxLength={500}/><small>Enter country names separated by commas. ADICo will verify and approve the final sales markets.</small></label>
        <label>Product photograph<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/></label>
        <label className="wide">Product description<textarea name="description" rows={4} maxLength={3000}/></label>
        <label className="wide">Specifications / ingredients / size / packaging<textarea name="specifications" rows={4} maxLength={4000}/></label>
        <button type="submit">Submit for ADICo review</button>
      </form>
    </section>
    <section className="inventory-panel"><h2>Your submissions</h2>
      {!submissions?.length ? <p>You have not submitted any products yet.</p> : <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Wholesale price</th><th>Status</th><th>Administrator feedback</th><th>Submitted</th></tr></thead><tbody>{submissions.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.sku}</td><td>{s.category}</td><td>{s.wholesale_price} {s.suggested_currency}</td><td>{s.status.replaceAll("_"," ")}</td><td>{s.admin_notes||"—"}</td><td>{new Date(s.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
