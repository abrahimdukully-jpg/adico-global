import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  currency_code: string | null;
};

function formatPrice(product: Product) {
  const price = Number((product as Product & { retail_price?: number | string | null }).retail_price ?? 0);
  if (!Number.isFinite(price) || price <= 0) return null;
  const currency = product.currency_code || "USD";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(price);
}

export default async function CataloguePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let canViewPrices = false;
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profile?.role === "admin" || profile?.role === "regional_rep" || profile?.role === "customer") canViewPrices = true;
    if (profile?.role === "retailer") {
      const { data: approved } = await supabase.from("retailer_applications").select("id").eq("user_id", user.id).eq("status", "approved").maybeSingle();
      canViewPrices = Boolean(approved);
    }
  }

  const { data, error } = await supabase
    .from("products")
    .select("id,name,description,category,image_url,currency_code")
    .eq("is_active", true)
    .not("image_url", "is", null)
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  const products = (data ?? []) as Product[];
  const priceMap = new Map<string, {retail_price:number|string;currency_code:string}>();
  if (canViewPrices && products.length) {
    const { data: prices } = await supabase.from("product_retail_prices").select("product_id,retail_price,currency_code").in("product_id", products.map(p=>p.id));
    for (const p of prices ?? []) priceMap.set(p.product_id,{retail_price:p.retail_price,currency_code:p.currency_code});
  }
  const categories = Array.from(new Set(products.map((product) => product.category || "Other products")));

  return (
    <main className="catalogue-page">
      <header className="catalogue-header">
        <Link href="/">← ADICo Global</Link>
        <span>LIBERIA PRODUCT CATALOGUE</span>
      </header>

      <section className="catalogue-intro">
        <p className="eyebrow">ADICo Global · Liberia collection</p>
        <h1>Everyday products.<br />A connected marketplace.</h1>
        <p>Explore products currently presented in the ADICo Global catalogue. Contact our sales team for current prices, availability and ordering information.</p>
        <p className="catalogue-status">Retail prices are available to signed-in, authorised ADICo account holders. Please log in to view prices.</p>
        <Link className="primary" href="/sales-enquiry">Contact our sales team</Link>
      </section>

      {error ? (
        <section className="catalogue-note" role="status">
          <h2>Catalogue temporarily unavailable</h2>
          <p>We are refreshing the product catalogue. Please check again shortly.</p>
        </section>
      ) : products.length === 0 ? (
        <section className="catalogue-note">
          <h2>Product listings are being prepared</h2>
          <p>ADICo is confirming product images and specifications before displaying listings.</p>
        </section>
      ) : (
        <section className="catalogue-products" aria-label="Available catalogue products">
          {categories.map((category) => (
            <section className="catalogue-product-group" key={category}>
              <h2>{category}</h2>
              <div className="catalogue-product-grid">
                {products.filter((product) => (product.category || "Other products") === category).map((product) => {
                  const privatePrice = priceMap.get(product.id);
                  const price = canViewPrices && privatePrice ? new Intl.NumberFormat("en-US",{style:"currency",currency:privatePrice.currency_code||"USD"}).format(Number(privatePrice.retail_price)) : null;
                  return (
                    <article className="catalogue-product-card" key={product.id}>
                      <div className="catalogue-product-image">
                        {product.image_url ? (
                          <Image src={product.image_url} alt={product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 25vw" unoptimized style={{ objectFit: "contain" }} />
                        ) : null}
                      </div>
                      <div className="catalogue-product-copy">
                        <h3>{product.name}</h3>
                        {product.description ? <p>{product.description}</p> : null}
                        {canViewPrices && price ? <strong className="catalogue-product-price">{price}</strong> : <Link className="catalogue-product-price" href={user ? `/sales-enquiry?product=${encodeURIComponent(product.name)}` : "/sign-in"}>{user ? "Contact Sales for Price →" : "Log in to view price →"}</Link>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </section>
      )}

      <section className="catalogue-note">
        <h2>Ordering information</h2>
        <p>Retail prices are visible after sign-in to authorised ADICo accounts. For product availability, verified pack details and ordering assistance, please contact our sales team. Sending an enquiry does not place an order; orders and payments are subject to confirmation.</p>
        <Link href="/sales-enquiry">Ask our sales team about a product →</Link>
        <p><Link href="/retailer-interest">Interested in becoming an ADICo retailer? Enquire here →</Link></p>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand"><Image src="/adico-global-logo.svg" alt="ADICo Global" width={260} height={70}/><p>Connecting People. Creating Opportunities.</p></div>
          <div><h3>Explore</h3><Link href="/">Home</Link><Link href="/catalogue">Product catalogue</Link><Link href="/retailer-interest">Become a retailer</Link></div>
          <div><h3>Business</h3><Link href="/supplier-partnership">Supplier partnerships</Link><Link href="/sales-enquiry">Contact sales</Link></div>
          <div><h3>Information</h3><Link href="/privacy">Privacy notice</Link><span>Availability subject to local requirements.</span></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} ADICo Global. All rights reserved.</span><span>Owned and operated by ADICo</span></div>
      </footer>
    </main>
  );
}
