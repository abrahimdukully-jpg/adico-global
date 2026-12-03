import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const {data:role,error:roleError}=await supabase.rpc("current_role");
 if(roleError||role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
 const form=await request.formData();const id=String(form.get("application_id")??"");const decision=String(form.get("decision")??"");const notes=String(form.get("admin_notes")??"").trim().slice(0,2000);
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["under_review","approved","rejected"].includes(decision))return NextResponse.json({error:"Invalid supplier application review."},{status:400});
 const {error}=await supabase.rpc("admin_review_supplier_application",{p_application_id:id,p_decision:decision,p_admin_notes:notes||null});
 if(error)return NextResponse.json({error:error.message||"Could not update supplier application."},{status:400});
 return NextResponse.redirect(new URL("/admin/supplier-applications",request.url),303);
}
