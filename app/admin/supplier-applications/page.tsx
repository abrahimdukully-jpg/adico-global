import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export default async function SupplierApplicationsAdminPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <main className="admin-page"><h1>Administrator sign-in required</h1><Link href="/sign-in">Log in</Link></main>;
 const {data:role}=await supabase.rpc("current_role");
 if(role!=="admin")return <main className="admin-page"><h1>Access restricted</h1></main>;
 const {data:apps,error}=await supabase.from("supplier_applications").select("id,user_id,email,company_name,country_code,supplier_type,contact_name,phone,website,status,admin_notes,created_at").order("created_at",{ascending:false});
 return <main className="admin-page"><Link href="/admin/inventory">← Administration</Link><p className="eyebrow">Supplier network</p><h1>Supplier applications</h1><p>Review company and country details before activating supplier accounts. Approval changes the applicant's account role to supplier and locks their operating market to the approved country.</p>
 {error?<p role="alert">Unable to load supplier applications.</p>:!apps?.length?<p>No supplier applications have been received yet.</p>:<div className="enquiry-list">{apps.map(a=><article className="enquiry-card" key={a.id}><div className="enquiry-top"><h2>{a.company_name}</h2><span>{a.status.replaceAll("_"," ")}</span></div><p><strong>Country:</strong> {new Intl.DisplayNames(["en"],{type:"region"}).of(a.country_code)||a.country_code} · <strong>Type:</strong> {a.supplier_type.replaceAll("_"," ")}</p><p><strong>Contact:</strong> {a.contact_name} · {a.phone||"No phone supplied"}</p><p><strong>Account email:</strong> {a.email||"Email not available"}</p>{a.website&&<p><a href={a.website} target="_blank" rel="noreferrer">{a.website}</a></p>}{a.admin_notes&&<p>Previous note: {a.admin_notes}</p>}
 <form action="/api/admin/supplier-applications" method="post" className="inventory-form"><input type="hidden" name="application_id" value={a.id}/><label>Review notes<textarea name="admin_notes" rows={2} maxLength={2000} defaultValue={a.admin_notes||""}/></label><label>Decision<select name="decision" defaultValue={a.status==="pending"?"under_review":a.status}><option value="under_review">Under review</option><option value="approved">Approve & activate supplier</option><option value="rejected">Reject application</option></select></label><button type="submit" disabled={a.status==="approved"||a.status==="rejected"}>Save decision</button></form>
 </article>)}</div>}</main>;
}
