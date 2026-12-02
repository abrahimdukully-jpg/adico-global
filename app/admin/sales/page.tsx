import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
export default async function AdminSalesPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Administrator sign-in required</h1></main>;
 const {data:role}=await supabase.rpc("current_role");
 if(role!=="admin")return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Access restricted</h1></main>;
 const {data:sales,error}=await supabase.from("sales_orders").select("id,retailer_user_id,order_reference,currency,gross_amount,status,created_at").order("created_at",{ascending:false}).limit(200);
 const ids=[...new Set((sales??[]).map(s=>s.retailer_user_id))];
 const {data:profiles}=ids.length?await supabase.from("profiles").select("id,full_name,country_code").in("id",ids):{data:[] as any[]};
 const names=new Map((profiles??[]).map(p=>[p.id,[p.full_name,p.country_code].filter(Boolean).join(" · ")]));
 const money=(n:number,c:string)=>new Intl.NumberFormat(undefined,{style:"currency",currency:c||"USD"}).format(n);
 return <main className="admin-page"><Link href="/">← ADICo Global</Link><p className="eyebrow">Central administration</p><h1>Retailer sales verification</h1><p>Verify reported customer sales against receipts or other evidence before marking them completed. Completion automatically records a 10% commission on the final retail selling price. No payment is initiated here.</p><nav className="admin-nav"><Link href="/admin/commissions">Commission ledger</Link><Link href="/admin/inventory">Inventory & consignments</Link><Link href="/admin/retailer-interest">Retailer enquiries</Link></nav>{error?<p role="alert">Sales could not be loaded.</p>:!sales?.length?<p>No retailer sales have been reported.</p>:<div className="enquiry-list">{sales.map(s=><article className="enquiry-card" key={s.id}><div className="enquiry-top"><h2>{s.order_reference}</h2><span>{s.status.replaceAll("_"," ")}</span></div><p>{names.get(s.retailer_user_id)??"Retailer"} · {money(Number(s.gross_amount),s.currency)}</p><p>Commission at 10%: {money(Number(s.gross_amount)*0.1,s.currency)}</p><small>Reported {new Date(s.created_at).toLocaleString()}</small>{s.status==="reported"||s.status==="paid"?<form action="/api/admin/sales" method="post"><input type="hidden" name="id" value={s.id}/><label>Verification decision<select name="decision" defaultValue="completed"><option value="completed">Verify and complete sale</option><option value="disputed">Dispute report</option><option value="cancelled">Cancel report</option></select></label><button type="submit">Save verification</button></form>:null}</article>)}</div>}</main>;
}
