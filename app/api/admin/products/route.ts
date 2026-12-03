import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const slugify=(value:string)=>value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,120);
const validCountry=(value:string)=>/^[A-Z]{2}$/.test(value);
export async function POST(request:Request) {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) return NextResponse.json({error:"Sign in required."},{status:401});
  const {data:role,error:roleError}=await supabase.rpc("current_role");
  if(roleError||role!=="admin") return NextResponse.json({error:"Administrator access required."},{status:403});
  const form=await request.formData();

  const action=String(form.get("action")??"");
  if(action==="set_market"||action==="update_image") {
    const productId=String(form.get("product_id")??"");
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
      return NextResponse.json({error:"Enter a valid product."},{status:400});
    }
    if(action==="set_market") {
      const countryCode=String(form.get("country_code")??"").trim().toUpperCase();
      if(!validCountry(countryCode)) return NextResponse.json({error:"Enter a valid two-letter country code."},{status:400});
      const {error}=await supabase.from("products").update({available_countries:[countryCode],updated_at:new Date().toISOString()}).eq("id",productId);
      if(error) return NextResponse.json({error:"Could not assign the product's local market."},{status:400});
      return NextResponse.redirect(new URL("/admin/products?market_updated=1",request.url),303);
    }
    const imageUrl=String(form.get("image_url")??"").trim();
    if(!imageUrl||imageUrl.length>1000||!/^https:\/\//i.test(imageUrl)) {
      return NextResponse.json({error:"Select a valid stored product photograph before saving."},{status:400});
    }
    const {error}=await supabase.from("products").update({image_url:imageUrl,updated_at:new Date().toISOString()}).eq("id",productId);
    if(error) return NextResponse.json({error:"Could not attach the photograph to this product."},{status:400});
    return NextResponse.redirect(new URL("/admin/products?image_updated=1",request.url),303);
  }

  const sku=String(form.get("sku")??"").trim();
  const name=String(form.get("name")??"").trim();
  const category=String(form.get("category")??"").trim();
  const currency=String(form.get("currency_code")??"USD");
  const countryCode=String(form.get("country_code")??"").trim().toUpperCase();
  const wholesaleCost=Number(form.get("wholesale_cost"));
  const price=Number(form.get("retail_price"));
  const minimumRetailPrice=Math.round(wholesaleCost*1.40*100)/100;
  const image=String(form.get("image_url")??"").trim();
  const description=String(form.get("description")??"").trim();
  const active=form.get("is_active")==="true";
  if(!sku||sku.length>64||!name||name.length>160||!category||category.length>80||!["USD","LRD","NOK"].includes(currency)||!validCountry(countryCode)||!Number.isFinite(wholesaleCost)||wholesaleCost<=0||!Number.isFinite(price)||price<minimumRetailPrice||image.length>1000||description.length>2000) {
    return NextResponse.json({error:"Please check the product details, including its two-letter local market country code. Retail price must be at least 140% of wholesale cost (40% markup).",minimumRetailPrice:Number.isFinite(minimumRetailPrice)?minimumRetailPrice:null},{status:400});
  }
  const categorySlug=slugify(category);
  const {data:categoryRow,error:categoryError}=await supabase.from("product_categories").upsert({name:category,slug:categorySlug,is_active:true},{onConflict:"name"}).select("id").single();
  if(categoryError||!categoryRow) return NextResponse.json({error:"Could not save the product category."},{status:500});
  const baseSlug=slugify(name)||"product";
  const slug=baseSlug+"-"+crypto.randomUUID().slice(0,8);
  const {error}=await supabase.from("products").insert({
    sku,name,category,category_id:categoryRow.id,slug,description:description||null,image_url:image||null,
    currency,currency_code:currency,wholesale_cost:wholesaleCost,retail_price:price,active,is_active:active,
    available_countries:[countryCode]
  });
  if(error) {
    console.error("Admin product insert failed",error.code);
    return NextResponse.json({error:"Could not save the product. Check that the SKU is unique."},{status:500});
  }
  return NextResponse.redirect(new URL("/admin/products",request.url),303);
}
