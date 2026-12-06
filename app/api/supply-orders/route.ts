import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const form=await request.formData();const action=String(form.get("action")??"");
 let result:any;
 if(action==="place"){
  const product=String(form.get("product_id")??""),quantity=Number(form.get("quantity"));
  if(!uuid.test(product)||!Number.isSafeInteger(quantity)||quantity<1)return NextResponse.json({error:"Select a product and valid quantity."},{status:400});
  result=await supabase.rpc("retailer_place_supply_order",{p_product_id:product,p_quantity:quantity});
 }else if(action==="review"){
  const id=String(form.get("order_id")??"");if(!uuid.test(id))return NextResponse.json({error:"Invalid order."},{status:400});
  result=await supabase.rpc("regional_review_supply_order",{p_order_id:id,p_approve:String(form.get("decision"))==="approve",p_notes:String(form.get("notes")??"")});
 }else if(action==="supplier"){
  const id=String(form.get("order_id")??""),quantity=Number(form.get("available_quantity"));
  if(!uuid.test(id)||!Number.isSafeInteger(quantity)||quantity<1)return NextResponse.json({error:"Enter a valid order and available quantity."},{status:400});
  result=await supabase.rpc("supplier_confirm_supply_order",{p_order_id:id,p_available_quantity:quantity,p_reference:String(form.get("reference")??""),p_ready:String(form.get("ready"))==="yes"});
 }else if(action==="regional"){
  const id=String(form.get("order_id")??"");const step=String(form.get("step")??"");
  if(!uuid.test(id)||!["collect","deliver"].includes(step))return NextResponse.json({error:"Invalid fulfilment step."},{status:400});
  result=await supabase.rpc("regional_update_supply_order",{p_order_id:id,p_action:step,p_reference:String(form.get("reference")??"")});
 }else return NextResponse.json({error:"Unknown order action."},{status:400});
 if(result?.error){console.error("Supply order action failed",action,result.error.code);return NextResponse.json({error:result.error.message||"The order action could not be completed."},{status:400});}
 const {data:role}=await supabase.rpc("current_role");
 const destination=action==="place"?"/retailer/orders":action==="supplier"?"/supplier/fulfilment":action==="review"?(role==="admin"?"/admin/inventory":"/regional/orders"):action==="regional"?(role==="admin"?"/admin/inventory":"/regional/orders"):"/";
 return NextResponse.redirect(new URL(destination,request.url),303);
}
