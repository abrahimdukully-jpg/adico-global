import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export default async function SupplyChainPage(){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();
 if(!user)return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Administrator sign-in required</h1></main>;
 const {data:role}=await s.rpc("current_role");
 if(role!=="admin")return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Access restricted</h1></main>;
 const {data:orders,error}=await s.from("supply_orders").select("id,order_reference,country_code,retailer_user_id,product_id,quantity,status,created_at").order("created_at",{ascending:false}).limit(200);
 const retailerIds=[...new Set((orders??[]).map(o=>o.retailer_user_id))],productIds=[...new Set((orders??[]).map(o=>o.product_id))];
 const [{data:retailers},{data:products}]=await Promise.all([
  retailerIds.length?s.from("retailer_applications").select("user_id,applicant_name,city").in("user_id",retailerIds):Promise.resolve({data:[] as any[]}),
  productIds.length?s.from("products").select("id,name").in("id",productIds):Promise.resolve({data:[] as any[]})
 ]);
 const retailerNames=new Map((retailers??[]).map(r=>[r.user_id,[r.applicant_name,r.city].filter(Boolean).join(" · ")]));
 const productNames=new Map((products??[]).map(p=>[p.id,p.name]));
 const counts=(orders??[]).reduce((a:any,o:any)=>(a[o.status]=(a[o.status]??0)+1,a),{});
 return <main className="admin-page"><Link href="/">← ADICo Global</Link><p className="eyebrow">Central administration</p><h1>Supply chain & order fulfilment</h1><p>ADICo operates an order-driven, supplier-to-retailer model without routine warehousing. Approved regional representatives have sole responsibility for processing retailer orders in their assigned markets. Central administrators monitor order activity, supplier performance and regional operations but do not approve, reject or process retailer orders.</p>
 <nav className="admin-nav"><Link href="/admin/products">Product catalogue</Link><Link href="/admin/retailer-interest">Retailer enquiries</Link><Link href="/admin/supplier-applications">Supplier applications</Link><Link href="/admin/supplier-submissions">Supplier product review</Link><Link href="/admin/sales">Sales verification</Link><Link href="/admin/commissions">Commission ledger</Link><Link href="/regional/orders">Regional order desk</Link><Link href="/supplier/fulfilment">Supplier fulfilment portal</Link></nav>
 <section className="inventory-panel"><h2>Order pipeline</h2>{error?<p role="alert">Supply orders could not be loaded.</p>:<div className="inventory-chips">{Object.entries({pending_regional_approval:"Awaiting regional approval",approved_for_supplier:"Sent to supplier",supplier_confirmed:"Supplier confirmed",ready_for_collection:"Ready for collection",collected_by_rep:"Collected by representative",delivered_to_retailer:"Delivered",rejected:"Rejected"}).map(([k,label])=><span key={k}>{label}: {counts[k]??0}</span>)}</div>}</section>
 <section className="inventory-panel"><h2>Recent orders</h2>{!orders?.length?<p>No supply orders have been placed yet.</p>:<div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>Reference</th><th>Market</th><th>Quantity</th><th>Status</th><th>Created</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{o.order_reference}</td><td>{o.country_code}</td><td>{o.quantity}</td><td>{o.status.replaceAll("_"," ")}</td><td>{new Date(o.created_at).toLocaleString()}</td></tr>)}</tbody></table></div>}</section>
 <section className="inventory-panel"><h2>Operating rules</h2><ul><li>Retailers order only products approved for their own country.</li><li>Only the approved regional representative assigned to the retailer’s country may process that retailer’s orders.</li><li>Suppliers see product, quantity and collection status only—not retailer identity or contact details.</li><li>Regional representatives coordinate collection and delivery and record proof references.</li><li>ADICo administrators retain oversight of every market and order.</li><li>Optional ADICo distribution centres can be introduced later if local demand justifies them.</li></ul></section></main>;
}
