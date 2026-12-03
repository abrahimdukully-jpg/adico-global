import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const slugify=(value:string)=>value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,120);
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({error:"Sign in required."},{status:401});
  const { data: role } = await supabase.rpc("current_role");
  if (role !== "admin") return NextResponse.json({error:"Administrator access required."},{status:403});
  const form = await request.formData();
  const id = String(form.get("submission_id")??"");
  const action = String(form.get("action")??"");
  const notes = String(form.get("admin_notes")??"").trim().slice(0,2000);
  if (!id || !["review","changes","reject","approve"].includes(action)) return NextResponse.json({error:"Invalid review action."},{status:400});
  const { data: submission, error: readError } = await supabase.from("supplier_product_submissions").select("*").eq("id",id).maybeSingle();
  if (readError || !submission) return NextResponse.json({error:"Submission not found."},{status:404});
  if (submission.status === "approved" || submission.status === "rejected") return NextResponse.json({error:"This submission has already been finalised."},{status:409});
  if (action === "approve") {
    const supplierCountry = String(submission.supplier_country_code ?? "").trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(supplierCountry)) return NextResponse.json({error:"Supplier country is not verified. Update the supplier profile before approval."},{status:400});
    const { data: supplierProfile } = await supabase.from("profiles").select("role,country_code").eq("id",submission.supplier_user_id).maybeSingle();
    if (supplierProfile?.role !== "supplier" || String(supplierProfile.country_code ?? "").toUpperCase() !== supplierCountry) return NextResponse.json({error:"Supplier country no longer matches the submission. ADICo must resolve this before approval."},{status:409});
    const { data: existing } = await supabase.from("products").select("id").eq("sku",submission.sku).maybeSingle();
    if (existing) return NextResponse.json({error:"That SKU already exists in the product catalogue. Resolve the duplicate before approval."},{status:409});
    let imageUrl: string | null = null;
    if (submission.image_path) {
      const { data: signed } = await supabase.storage.from("supplier-submissions").createSignedUrl(submission.image_path, 60 * 60 * 24 * 365);
      imageUrl = signed?.signedUrl ?? null;
    }
    const { data: categoryRow, error: categoryError } = await supabase.from("product_categories").upsert({name:submission.category,slug:slugify(submission.category),is_active:true},{onConflict:"name"}).select("id").single();
    if (categoryError || !categoryRow) return NextResponse.json({error:"Could not prepare the product category."},{status:400});
    const slug = (slugify(submission.name)||"product")+"-"+crypto.randomUUID().slice(0,8);
    const { error: productError } = await supabase.from("products").insert({
      sku:submission.sku,name:submission.name,category:submission.category,category_id:categoryRow.id,
      slug,description:[submission.description,submission.specifications].filter(Boolean).join("\n\n")||null,
      image_url:imageUrl,currency:submission.suggested_currency,currency_code:submission.suggested_currency,
      available_countries:[supplierCountry],retail_price:Math.round(Number(submission.wholesale_price)*1.4*100)/100,wholesale_cost:submission.wholesale_price,active:false,is_active:false
    });
    if (productError) return NextResponse.json({error:"Could not create the approved product record."},{status:400});
    const { data: createdProduct } = await supabase.from("products").select("id").eq("sku",submission.sku).single();
    if (!createdProduct) return NextResponse.json({error:"Product was created but its retail price could not be linked."},{status:500});
    const calculatedRetailPrice = Math.round(Number(submission.wholesale_price) * 1.4 * 100) / 100;
    const { error: priceError } = await supabase.from("product_retail_prices").insert({product_id:createdProduct.id,retail_price:calculatedRetailPrice,currency_code:submission.suggested_currency});
    if (priceError) return NextResponse.json({error:"Product was created but the protected retail price could not be saved. The product remains unpublished; please contact ADICo support."},{status:500});
    const { error: publishError } = await supabase.from("products").update({active:true,is_active:true}).eq("id",createdProduct.id);
    if (publishError) return NextResponse.json({error:"Pricing was saved but publication failed. The product remains unpublished; please retry or contact ADICo support."},{status:500});
  }
  const status = action === "approve" ? "approved" : action === "reject" ? "rejected" : action === "changes" ? "changes_requested" : "under_review";
  const { error: updateError } = await supabase.from("supplier_product_submissions").update({status,admin_notes:notes||null,reviewed_by:user.id,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",id);
  if (updateError) return NextResponse.json({error:"Product review status could not be updated."},{status:400});
  return NextResponse.redirect(new URL("/admin/supplier-submissions",request.url),303);
}
