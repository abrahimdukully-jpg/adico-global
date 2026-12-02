import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";

const currencies=["USD","LRD","NOK","EUR","GBP"];
export async function POST(request:Request){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const [{data:profile},{data:application}]=await Promise.all([
  supabase.from("profiles").select("role").eq("id",user.id).maybeSingle(),
  supabase.from("retailer_applications").select("id").eq("user_id",user.id).eq("status","approved").maybeSingle()
 ]);
 if(profile?.role!=="retailer"||!application)return NextResponse.json({error:"An ADICo-approved retailer account is required."},{status:403});
 const form=await request.formData();
 const amount=Number(form.get("gross_amount")),currency=String(form.get("currency")??"");
 if(!Number.isFinite(amount)||amount<=0||amount>100000000||!currencies.includes(currency))return NextResponse.json({error:"Enter a valid final retail amount and currency."},{status:400});
 const {error}=await supabase.from("sales_orders").insert({retailer_user_id:user.id,order_reference:"RTL-"+randomUUID().slice(0,8).toUpperCase(),currency,gross_amount:amount,eligible_commission_base:0,status:"reported"});
 if(error){console.error("Retailer sale report failed",error.code);return NextResponse.json({error:"Sale report could not be saved. Please contact ADICo support."},{status:400});}
 return NextResponse.redirect(new URL("/retailer/sales",request.url),303);
}
