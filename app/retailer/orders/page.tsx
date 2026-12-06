import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export default async function RetailerOrdersPage(){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();
 if(!user)return <main className="admin-page"><h1>Sign in required</h1><Link href="/sign-in">Sign in</Link></main>;
 const {data:p}=await s.from("profiles").select("role,country_code").eq("id",user.id).maybeSingle();
 if(p?.role!=="retailer")return <main className="admin-page"><h1>Approved retailer access required</h1></main>;
 const country=(p.country_code??"").toUpperCase();
 const {data:products}=await s.from("products").select("id,name,sku,category,available_countries").eq("is_active",true).contains("available_countries",[country]).order("name");
 const ids=(products??[]).map(x=>x.id);const {data:prices}=ids.length?await s.from("product_retail_prices").select("product_id,retail_price,currency_code").in("product_id",ids):{data:[] as any[]};
 const priceMap=new Map((prices??[]).map(x=>[x.product_id,x]));
 const {data:orders}=await s.from("supply_orders").select("id,order_reference,product_id,quantity,status,created_at").eq("retailer_user_id",user.id).order("created_at",{ascending:false});
 const names=new Map((products??[]).map(x=>[x.id,x.name]));
 return <main className="admin-page"><Link href="/catalogue">← Product catalogue</Link><p className="eyebrow">Retailer portal</p><h1>Place & track local orders</h1><p>Your order is reviewed by the assigned regional representative, or by an ADICo administrator when no representative has yet been appointed. ADICo then coordinates supplier preparation, collection and delivery. Supplier identities and retailer identities are kept confidential from one another.</p>
 <section className="inventory-panel"><h2>Place a product order</h2>{!products?.length?<p>No approved products are currently listed for your local market.</p>:<div className="enquiry-list">{products.map(x=>{const pr=priceMap.get(x.id);return <article className="enquiry-card" key={x.id}><h3>{x.name}</h3><p>{x.category} · {pr?new Intl.NumberFormat(undefined,{style:"currency",currency:pr.currency_code||"USD"}).format(Number(pr.retail_price)):"Price pending"}</p><form action="/api/supply-orders" method="post"><input type="hidden" name="action" value="place"/><input type="hidden" name="product_id" value={x.id}/><label>Quantity<input type="number" name="quantity" min="1" max="100000" defaultValue="1" required/></label><button type="submit" disabled={!pr}>Submit order for ADICo approval</button></form></article>})}</div>}</section>
 <section className="inventory-panel"><h2>Your orders</h2>{!orders?.length?<p>You have not placed any product orders yet.</p>:<div className="enquiry-list">{orders.map(o=><article className="enquiry-card" key={o.id}><h3>{o.order_reference}</h3><p>{names.get(o.product_id)??"Product"} · Quantity: {o.quantity}</p><strong>{o.status.replaceAll("_"," ")}</strong><small>{new Date(o.created_at).toLocaleString()}</small></article>)}</div>}</section></main>;
}
