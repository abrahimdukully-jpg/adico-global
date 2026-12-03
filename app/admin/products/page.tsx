import ProductImageUpload from "./image-upload";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Product = { id:string; sku:string; name:string; category:string|null; currency_code:string; is_active:boolean; slug:string; available_countries:string[]|null; image_url:string|null };
export default async function AdminProductsPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Administrator sign-in required</h1></main>;
  const {data:role}=await supabase.rpc("current_role");
  if(role!=="admin") return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Access restricted</h1><p>This workspace is limited to authorised administrators.</p></main>;
  const {data,error}=await supabase.from("products").select("id,sku,name,category,currency_code,is_active,slug,available_countries,image_url").order("created_at",{ascending:false});
  const products=(data??[]) as Product[];
  return <main className="admin-page"><Link href="/">← ADICo Global</Link><p className="eyebrow">Central administration</p><h1>Product catalogue</h1><nav className="admin-nav"><Link href="/admin/inventory">Inventory & consignments</Link><Link href="/admin/retailer-interest">Retailer enquiries</Link></nav><p>Create and maintain ADICo products. Every product must be assigned to one approved local market before inventory can be received or allocated.</p>
  <section className="admin-product-form"><h2>Add a product</h2><p>Pricing policy: enter the confidential wholesale cost and set a retail price of at least 140% of that cost (40% markup). Supplier costs are for internal use only and are never shown in the public catalogue. Retailer commission is 10% of the final selling price on eligible completed sales.</p><form action="/api/admin/products" method="post">
    <label>SKU<input name="sku" required maxLength={64}/></label>
    <label>Product name<input name="name" required maxLength={160}/></label>
    <label>Category<input name="category" required maxLength={80}/></label>
    <label>Local market country code<input name="country_code" required minLength={2} maxLength={2} pattern="[A-Za-z]{2}" placeholder="LR or NO"/><small>Use the supplier's ADICo-verified country code (ISO 3166-1 alpha-2).</small></label>
    <label>Currency<select name="currency_code" defaultValue="USD"><option>USD</option><option>LRD</option><option>NOK</option></select></label>
    <label>Wholesale cost (confidential)<input name="wholesale_cost" type="number" min="0.01" step="0.01" required/></label>
    <label>Retail price (minimum 40% markup)<input name="retail_price" type="number" min="0.01" step="0.01" required/></label>
    <ProductImageUpload />
    <label>Description (optional)<textarea name="description" rows={3} maxLength={2000}/></label>
    <label className="admin-inline"><input name="is_active" type="checkbox" value="true"/> Publish in public catalogue</label>
    <button type="submit">Save product</button>
  </form></section>
  <h2>Products ({products.length})</h2>{error?<p role="alert">Unable to load products. Check administrator database permissions.</p>:products.length===0?<p>No products have been added yet.</p>:<div className="enquiry-list">{products.map(p=>{const markets=p.available_countries??[];const marketNames=markets.map(code=>new Intl.DisplayNames(["en"],{type:"region"}).of(code)||code);return <article className="enquiry-card" key={p.id}><div className="enquiry-top"><h2>{p.name}</h2><span>{p.is_active?"Published":"Hidden"}</span></div><p>{p.sku} · {p.category??"Uncategorised"}</p><p><strong>Approved local market:</strong> {marketNames.length?marketNames.join(", "):"Not assigned — stock receipt and allocation are blocked"}</p><form action="/api/admin/products" method="post" className="inventory-form"><input type="hidden" name="action" value="set_market"/><input type="hidden" name="product_id" value={p.id}/><label>Assign local market country code<input name="country_code" required minLength={2} maxLength={2} pattern="[A-Za-z]{2}" defaultValue={markets[0]??""} placeholder="LR or NO"/></label><button type="submit">Save market</button></form><form action="/api/admin/products" method="post" className="inventory-form"><input type="hidden" name="action" value="update_image"/><input type="hidden" name="product_id" value={p.id}/><h3>Product photograph</h3>{p.image_url?<p><img src={p.image_url} alt={p.name} style={{width:140,height:110,objectFit:"contain",background:"#fff"}}/></p>:<p>No photograph attached yet.</p>}<ProductImageUpload initialImage={p.image_url??""}/><button type="submit">Save photograph to this product</button></form><small>/{p.slug}</small></article>})}</div>}
  </main>;
}
