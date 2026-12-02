import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const {data:role}=await supabase.rpc("current_role");if(role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
 const form=await request.formData(),id=String(form.get("id")??""),decision=String(form.get("decision")??"");
 if(!uuid.test(id)||!["completed","disputed","cancelled"].includes(decision))return NextResponse.json({error:"Invalid verification request."},{status:400});
 const update:any={status:decision,verified_by:user.id,verified_at:new Date().toISOString()};
 if(decision==="completed")update.completed_at=new Date().toISOString();
 const {error}=await supabase.from("sales_orders").update(update).eq("id",id).eq("status","reported");
 if(error){console.error("Sale verification failed",error.code);return NextResponse.json({error:"Sale verification failed."},{status:400});}
 return NextResponse.redirect(new URL("/admin/sales",request.url),303);
}
