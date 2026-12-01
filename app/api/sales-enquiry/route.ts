import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const emailPattern=/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
export async function POST(request: Request) {
  try {
    const body=await request.json();
    const full_name=String(body.full_name??"").trim();
    const email=String(body.email??"").trim().toLowerCase();
    const country_code=String(body.country_code??"");
    const product_name=String(body.product_name??"").trim();
    const message=String(body.message??"").trim();
    if(full_name.length<2||full_name.length>120) return NextResponse.json({error:"Enter your full name."},{status:400});
    if(email.length>254||!emailPattern.test(email)) return NextResponse.json({error:"Enter a valid email address."},{status:400});
    if(!["LR","NO"].includes(country_code)) return NextResponse.json({error:"Select Liberia or Norway."},{status:400});
    if(product_name.length<2||product_name.length>180) return NextResponse.json({error:"Select a product."},{status:400});
    if(message.length>1500) return NextResponse.json({error:"Your message is too long."},{status:400});
    if(body.consent_to_contact!=="true") return NextResponse.json({error:"Consent is required."},{status:400});
    const supabase=await createClient();
    const {error}=await supabase.from("sales_product_enquiries").insert({full_name,email,country_code,product_name,message:message||null,consent_to_contact:true,status:"received"});
    if(error) { console.error("Sales enquiry insert failed",error.code); return NextResponse.json({error:"We could not save your enquiry. Please try again later."},{status:503}); }
    return NextResponse.json({ok:true},{status:201});
  } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
}
