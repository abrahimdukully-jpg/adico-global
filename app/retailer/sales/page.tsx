import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function RetailerSalesPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Sign in required</h1></main>;
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(profile?.role!=="retailer")return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Retailer access only</h1></main>;
 const {data:sales,error}=await supabase.from("sales_orders").select("id,order_reference,currency,gross_amount,status,created_at,completed_at").eq("retailer_user_id",user.id).order("created_at",{ascending:false}).limit(100);
 const {data:commissions}=await supabase.from("commissions").select("sales_order_id,rate,eligible_base,amount,currency,status").eq("retailer_user_id",user.id).order("created_at",{ascending:false}).limit(100);
 const money=(n:number,c:string)=>new Intl.NumberFormat(undefined,{style:"currency",currency:c||"USD"}).format(n);
 return <main className="admin-page"><Link href="/">← ADICo Global</Link><p className="eyebrow">Retailer workspace</p><h1>Sales & commissions</h1><p>Report completed customer sales. ADICo verifies each report before the commission is confirmed. Retailer commission is 10% of the final retail selling price recorded for the sale.</p>
 <section className="inventory-panel"><h2>Report a customer sale</h2><form action="/api/retailer/sales" method="post" className="inventory-form"><label>Final retail total<input name="gross_amount" type="number" min="0.01" step="0.01" required/></label><label>Currency<select name="currency" required><option value="USD">USD</option><option value="LRD">LRD</option><option value="NOK">NOK</option><option value="EUR">EUR</option><option value="GBP">GBP</option></select></label><button type="submit">Submit sale for verification</button></form><small>Enter the total amount actually paid by the customer, before any retailer commission.</small></section>
 <section className="inventory-panel"><h2>Your sales history</h2>{error?<p role="alert">Sales history could not be loaded.</p>:!sales?.length?<p>No sales reported yet.</p>:<div className="enquiry-list">{sales.map(s=>{const c=commissions?.find(x=>x.sales_order_id===s.id);return <article className="enquiry-card" key={s.id}><h3>{s.order_reference}</h3><p>{money(Number(s.gross_amount),s.currency)} · {s.status.replaceAll("_"," ")}</p>{c?<p>Commission: {money(Number(c.amount),c.currency)} · {c.status.replaceAll("_"," ")}</p>:<p>Commission estimate: {money(Number(s.gross_amount)*0.1,s.currency)} · pending ADICo verification</p>}<small>{new Date(s.created_at).toLocaleString()}</small></article>})}</div>}</section></main>;
}
