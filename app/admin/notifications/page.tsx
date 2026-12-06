import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export default async function AdminNotificationsPage(){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();
 if(!user)return <main className="admin-page"><Link href="/">← ADICo Global</Link><h1>Administrator sign-in required</h1></main>;
 const {data:role}=await s.rpc("current_role");if(role!=="admin")return <main className="admin-page"><h1>Access restricted</h1></main>;
 const {data:items,error}=await s.from("admin_notifications").select("id,title,message,related_order_id,read_at,created_at").order("created_at",{ascending:false}).limit(100);
 const unread=(items??[]).filter(x=>!x.read_at).length;
 return <main className="admin-page"><Link href="/">← ADICo Global</Link><p className="eyebrow">Central administration</p><h1>Order notifications</h1><p>{unread} unread notification{unread===1?"":"s"}. New retailer orders appear here for administrator attention.</p><nav className="admin-nav"><Link href="/admin/inventory">Supply chain & order processing</Link><Link href="/admin/sales">Sales verification</Link></nav>{error?<p role="alert">Notifications could not be loaded.</p>:!items?.length?<p>No order notifications yet.</p>:<div className="enquiry-list">{items.map(n=><article className="enquiry-card" key={n.id}><div className="enquiry-top"><h2>{n.title}</h2><span>{n.read_at?"Read":"Unread"}</span></div><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small><div className="admin-nav">{n.related_order_id?<Link href="/admin/inventory">Open order processing desk →</Link>:null}{!n.read_at?<form action="/api/admin/notifications" method="post"><input type="hidden" name="id" value={n.id}/><button type="submit">Mark as read</button></form>:null}</div></article>)}</div>}</main>;
}
