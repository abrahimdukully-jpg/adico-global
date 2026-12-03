import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export default async function SupplierApplicationPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <main className="admin-page"><h1>Sign in to view your supplier application</h1><Link href="/sign-in">Log in</Link></main>;
 const {data:app}=await supabase.from("supplier_applications").select("company_name,country_code,supplier_type,status,admin_notes,created_at").eq("user_id",user.id).maybeSingle();
 const {data:profile}=await supabase.from("profiles").select("role,country_code").eq("id",user.id).maybeSingle();
 if(profile?.role==="supplier")return <main className="admin-page"><p className="eyebrow">Supplier account approved</p><h1>Welcome to ADICo Supplier Workspace</h1><p>Your supplier country is verified. You can now submit products for your local market only.</p><Link href="/supplier/products">Open supplier workspace →</Link></main>;
 if(!app)return <main className="admin-page"><h1>No supplier application found</h1><p>If you registered as a supplier, contact ADICo support.</p><Link href="/">Return home</Link></main>;
 const country=new Intl.DisplayNames(["en"],{type:"region"}).of(app.country_code)||app.country_code;
 return <main className="admin-page"><Link href="/">← ADICo Global</Link><p className="eyebrow">Supplier registration</p><h1>Application status</h1><section className="inventory-panel"><h2>{app.company_name}</h2><p>Registered market: <strong>{country}</strong></p><p>Supplier type: {app.supplier_type.replaceAll("_"," ")}</p><p>Status: <strong>{app.status.replaceAll("_"," ")}</strong></p>{app.admin_notes&&<p>ADICo feedback: {app.admin_notes}</p>}<p>ADICo will verify your company and country before enabling supplier product submissions.</p></section><Link href="/sign-in">Account sign-in</Link></main>;
}
