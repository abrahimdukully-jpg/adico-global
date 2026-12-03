import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "supplier") return NextResponse.json({ error: "Authorised supplier access required." }, { status: 403 });
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const sku = String(form.get("sku") ?? "").trim();
  const category = String(form.get("category") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const specifications = String(form.get("specifications") ?? "").trim();
  const currency = String(form.get("suggested_currency") ?? "USD");
  const rawPrice = String(form.get("wholesale_price") ?? "").trim();
  const price = rawPrice ? Number(rawPrice) : NaN;
  const availableCountries = [...new Set(String(form.get("available_countries") ?? "").split(",").map(c => c.trim()).filter(Boolean))];
  const file = form.get("image");
  if (name.length < 2 || name.length > 160 || !sku || sku.length > 64 || category.length < 2 || category.length > 80 || description.length > 3000 || specifications.length > 4000 || !["USD","LRD","NOK","EUR","GBP"].includes(currency) || (!Number.isFinite(price) || price < 0) || availableCountries.length > 100 || availableCountries.some(c => c.length > 80)) {
    return NextResponse.json({ error: "Please check the product information." }, { status: 400 });
  }
  let imagePath: string | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > 5 * 1024 * 1024 || !["image/jpeg","image/png","image/webp"].includes(file.type)) return NextResponse.json({ error: "Use a JPG, PNG or WebP image up to 5 MB." }, { status: 400 });
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    imagePath = user.id + "/" + randomUUID() + "." + ext;
    const { error: uploadError } = await supabase.storage.from("supplier-submissions").upload(imagePath, file, { contentType: file.type, upsert: false });
    if (uploadError) return NextResponse.json({ error: "Product photograph could not be uploaded." }, { status: 400 });
  }
  const { error } = await supabase.from("supplier_product_submissions").insert({
    supplier_user_id: user.id, name, sku, category, description: description || null,
    specifications: specifications || null, image_path: imagePath, suggested_currency: currency,
    wholesale_price: price, supplier_reference_price: price, suggested_available_countries: availableCountries, status: "submitted"
  });
  if (error) {
    if (imagePath) await supabase.storage.from("supplier-submissions").remove([imagePath]);
    console.error("Supplier product submission failed", error.code);
    return NextResponse.json({ error: "Submission could not be saved. Please contact ADICo support." }, { status: 400 });
  }
  return NextResponse.redirect(new URL("/supplier/products?submitted=1", request.url), 303);
}
