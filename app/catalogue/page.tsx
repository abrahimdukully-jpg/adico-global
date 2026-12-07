import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AddToCartButton, CatalogueCartPanel, CatalogueCartProvider } from "./catalogue-cart";

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  currency_code: string | null;
  available_countries: string[] | null;
};

export default async function CataloguePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let canViewPrices = false;
  let localCountryCode: string | null = null;
  let isAdmin = false;
  let isCustomer = false;
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role,country_code").eq("id", user.id).maybeSingle();
    isAdmin = profile?.role === "admin";
    isCustomer = profile?.role === "customer";
    localCountryCode = profile?.country_code?.toUpperCase() ?? null;
    if (isAdmin || profile?.role === "regional_rep" || profile?.role === "customer") canViewPrices = true;
    if (profile?.role === "retailer") {
      const { data: approved } = await supabase.from("retailer_applications").select("id").eq("user_id", user.id).eq("status", "approved").maybeSingle();
      canViewPrices = Boolean(approved);
    }
  }

  const { data, error } = await supabase
    .from("products")
    .select("id,name,description,category,image_url,currency_code,available_countries")
    .eq("is_active", true)
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  const allProducts = (data ?? []) as Product[];
  // Retailers and customers see only products supplied into their registered local market.
  // Administrators retain a cross-country oversight view.
  const products = isAdmin ? allProducts : localCountryCode
    ? allProducts.filter(p => (p.available_countries ?? []).includes(localCountryCode!))
    : [];
  const priceMap = new Map<string, {retail_price:number|string;currency_code:string}>();
  if (canViewPrices && products.length) {
    const { data: prices } = await supabase.from("country_product_prices").select("product_id,retail_price,currency_code").eq("country_code", localCountryCode ?? "").eq("is_active", true).in("product_id", products.map(p=>p.id));
    for (const p of prices ?? []) priceMap.set(p.product_id,{retail_price:p.retail_price,currency_code:p.currency_code});
  }
  const categories = Array.from(new Set(products.map((product) => product.category || "Other products")));
  const countryName = localCountryCode ? new Intl.DisplayNames(["en"], { type: "region" }).of(localCountryCode) : null;

  return (
    <CatalogueCartProvider>
    <main className="catalogue-page">
      <header className="catalogue-header">
        <Link href="/">← ADICo Global</Link>
        <span>ADICo GLOBAL PRODUCT CATALOGUE</span>
      </header>
      <section className="catalogue-intro">
        <p className="eyebrow">ADICo Global · Local marketplace</p>
        <h1>Local suppliers.<br />Stronger local businesses.</h1>
        <p>{isAdmin ? "Review local product markets across the ADICo network." : countryName ? `Products supplied by local businesses and offered for sale in ${countryName}.` : "Sign in with an ADICo account registered to your country to see products available in your local market."}</p>
        <p className="catalogue-status">Sign in to view product prices. Prices are shown only to account holders authorised for your local market.</p>
        {!user ? <Link className="primary" href="/sign-in">Sign in to view prices</Link> : !canViewPrices ? <Link className="primary" href="/retailer-interest">Apply to become an ADICo retailer</Link> : null}
      </section>
      {error ? (
        <section className="catalogue-note" role="status"><h2>Catalogue temporarily unavailable</h2><p>We are refreshing the product catalogue. Please check again shortly.</p></section>
      ) : products.length === 0 ? (
        <section className="catalogue-note"><h2>{localCountryCode ? "No local products listed yet" : "Local market not identified"}</h2><p>{localCountryCode ? "ADICo is onboarding local suppliers and retailers in your country. Please check again as the local catalogue grows." : "Your account must have a verified country before ADICo can show the correct local product catalogue."}</p></section>
      ) : (
        <section className="catalogue-products" aria-label="Local market products">
          {categories.map((category) => (
            <section className="catalogue-product-group" key={category}>
              <h2>{category}</h2>
              <div className="catalogue-product-grid">
                {products.filter((product) => (product.category || "Other products") === category).map((product) => {
                  const privatePrice = priceMap.get(product.id);
                  const price = canViewPrices && privatePrice ? new Intl.NumberFormat("en-US",{style:"currency",currency:privatePrice.currency_code||"USD"}).format(Number(privatePrice.retail_price)) : null;
                  const countries = (product.available_countries ?? []).map(code => new Intl.DisplayNames(["en"],{type:"region"}).of(code) || code);
                  return (
                    <article className="catalogue-product-card" key={product.id}>
                      <div className="catalogue-product-image">
                        {product.image_url ? <Image src={product.image_url} alt={product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 25vw" unoptimized style={{ objectFit: "contain" }} /> : null}
                      </div>
                      <div className="catalogue-product-copy">
                        <h3>{product.name}</h3>
                        {product.description ? <p>{product.description}</p> : null}
                        <p><strong>Local market:</strong> {countries.length ? countries.join(", ") : "Not assigned"}</p>
                        {canViewPrices && price ? <strong className="catalogue-product-price">{price}</strong> : isAdmin ? <span className="catalogue-product-price">Retail price not configured — update product pricing in Admin</span> : <Link className="catalogue-product-price" href={user ? "/retailer-interest" : "/sign-in"}>{user ? "Price available to approved retailers →" : "Sign in to view price →"}</Link>}
                        {isCustomer && privatePrice ? <AddToCartButton product={{ id: product.id, name: product.name, price: Number(privatePrice.retail_price), currency: privatePrice.currency_code || "USD" }} /> : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </section>
      )}
      <CatalogueCartPanel customer={isCustomer} />
      <section className="catalogue-note">
        <h2>ADICo local supply model</h2>
        <p>Suppliers serve retailers only in their verified home country. ADICo connects local suppliers with local retailers and coordinates product approval, pricing, orders and fulfilment. Cross-border supplier selling is not permitted.</p>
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
    </CatalogueCartProvider>
  );
}
