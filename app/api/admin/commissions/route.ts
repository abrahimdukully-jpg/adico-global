import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i;
const nextStatus:Record<string,string>={verified:"approved",approved:"payable",payable:"paid"};
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const {data:role}=await supabase.rpc("current_role");if(role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
 const form=await request.formData(),id=String(form.get("id")??""),status=String(form.get("status")??""),reference=String(form.get("payment_reference")??"").trim();
 if(!uuid.test(id))return NextResponse.json({error:"Invalid commission reference."},{status:400});
 const {data:current,error:readError}=await supabase.from("commissions").select("status").eq("id",id).maybeSingle();
 if(readError||!current)return NextResponse.json({error:"Commission record not found."},{status:404});
 if(nextStatus[current.status]!==status)return NextResponse.json({error:"This commission has already changed or the requested step is not allowed."},{status:409});
 if(status==="paid"&&(reference.length<3||reference.length>120))return NextResponse.json({error:"Enter a valid payment reference before recording payment."},{status:400});
 const update:any={status};
 if(status==="approved"){update.approved_by=user.id;update.approved_at=new Date().toISOString();}
 if(status==="paid"){update.paid_at=new Date().toISOString();update.payment_reference=reference;}
 const {data:updated,error}=await supabase.from("commissions").update(update).eq("id",id).eq("status",current.status).select("id").maybeSingle();
 if(error||!updated){console.error("Commission update failed",error?.code);return NextResponse.json({error:"Commission update failed. Refresh the ledger and try again."},{status:409});}
 return NextResponse.redirect(new URL("/admin/commissions",request.url),303);
}
