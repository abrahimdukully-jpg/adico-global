import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SupplierProductsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <main className="admin-page"><h1>Supplier sign-in required</h1><Link href="/sign-in">Log in</Link></main>;
  const { data: profile } = await supabase.from("profiles").select("role,country_code").eq("id", user.id).maybeSingle();
  if (profile?.role !== "supplier") return <main className="admin-page"><h1>Supplier access restricted</h1><p>This workspace is for authorised supplier accounts.</p></main>;
  if (!profile.country_code) return <main className="admin-page"><h1>Supplier country not verified</h1><p>ADICo must verify and add your registered country before you can submit products.</p></main>;
  const countryName = new Intl.DisplayNames(["en"], { type: "region" }).of(profile.country_code.toUpperCase()) || profile.country_code;
  const { data: submissions } = await supabase.from("supplier_product_submissions").select("id,name,sku,category,wholesale_price,suggested_currency,status,admin_notes,created_at,supplier_country_code").eq("supplier_user_id", user.id).order("created_at", { ascending: false });
  return <main className="admin-page">
    <Link href="/">← ADICo Global</Link><p className="eyebrow">Supplier workspace · {countryName}</p><h1>Supply your local market through ADICo</h1>
    <p>Your supplier account is registered in <strong>{countryName}</strong>. You may supply ADICo-approved retailers in {countryName} only. Suppliers cannot list products for sale in other countries through this account. ADICo coordinates product approval, pricing, local retailer access and fulfilment.</p>
    <section className="inventory-panel"><h2>New local product submission</h2>
      <form action="/api/supplier/products" method="post" encType="multipart/form-data" className="inventory-form">
        <label>Product name<input name="name" required maxLength={160}/></label>
        <label>Supplier SKU / product code<input name="sku" required maxLength={64}/></label>
        <label>Category<input name="category" required maxLength={80} placeholder="Food, household, electronics…"/></label>
        <label>Suggested currency<select name="suggested_currency"><option>USD</option><option>LRD</option><option>NOK</option><option>EUR</option><option>GBP</option></select></label>
        <label>Wholesale price (required)<input name="wholesale_price" type="number" min="0" step="0.01" required/></label>
        <label className="wide">Local supply country<input value={countryName} readOnly aria-readonly="true"/><small>Set by ADICo from your verified supplier account. It cannot be changed on a product submission.</small></label>
        <label>Product photograph<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/></label>
        <label className="wide">Product description<textarea name="description" rows={4} maxLength={3000}/></label>
        <label className="wide">Specifications / ingredients / size / packaging<textarea name="specifications" rows={4} maxLength={4000}/></label>
        <button type="submit">Submit local product for ADICo review</button>
      </form>
    </section>
    <section className="inventory-panel"><h2>Your submissions</h2>
      {!submissions?.length ? <p>You have not submitted any products yet.</p> : <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Local market</th><th>Wholesale price</th><th>Status</th><th>Administrator feedback</th><th>Submitted</th></tr></thead><tbody>{submissions.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.sku}</td><td>{s.category}</td><td>{s.supplier_country_code ? new Intl.DisplayNames(["en"],{type:"region"}).of(s.supplier_country_code) : countryName}</td><td>{s.wholesale_price} {s.suggested_currency}</td><td>{s.status.replaceAll("_"," ")}</td><td>{s.admin_notes||"—"}</td><td>{new Date(s.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
