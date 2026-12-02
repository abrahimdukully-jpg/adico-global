import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i;
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const {data:role}=await supabase.rpc("current_role");if(role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
 const form=await request.formData(),id=String(form.get("id")??""),status=String(form.get("status")??""),reference=String(form.get("payment_reference")??"").trim();
 if(!uuid.test(id)||!["verified","approved","payable","paid"].includes(status)||(status==="paid"&&(reference.length<3||reference.length>120)))return NextResponse.json({error:"Invalid commission update."},{status:400});
 const update:any={status};
 if(status==="approved"||status==="payable"||status==="paid"){update.approved_by=user.id;update.approved_at=new Date().toISOString();}
 if(status==="paid"){update.paid_at=new Date().toISOString();update.payment_reference=reference;}
 const {error}=await supabase.from("commissions").update(update).eq("id",id);
 if(error){console.error("Commission update failed",error.code);return NextResponse.json({error:"Commission update failed."},{status:400});}
 return NextResponse.redirect(new URL("/admin/commissions",request.url),303);
}
