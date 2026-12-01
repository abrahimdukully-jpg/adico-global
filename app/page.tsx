import Image from "next/image";
import Link from "next/link";
import RecoveryLinkHandler from "./recovery-link-handler";

const heroProducts = [
  {name:"Golden Puffy Cheese Snacks",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0042-Keuhtn9crMmjD6k9oBPIdLGqhZ7xGo.jpg"},
  {name:"Golden Tomato Paste",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0051-47SBVZPfAGqix7gdp8truAEdQ5FtTz.jpg"},
  {name:"Sun Island Gold Label Tea",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0023-QN63Tr2W9JrgajaMNyFsa6oKXcYmd9.jpg"},
  {name:"Besler Spaghetti",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0050-HJE0mb4lNWELOOHTWIk9PvK9cO7eo6.jpg"},
  {name:"Royal Sardines",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0028-jJProD3XaojSeEIuT6ztTiQNWtivuG.jpg"},
  {name:"Star Oil Cooking Oil",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0022-EO6dyhttriIUjTWlekdsXbURBtH9g2.jpg"}
];
const categories = [
  {name:"Biscuits & Snacks",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0042-Keuhtn9crMmjD6k9oBPIdLGqhZ7xGo.jpg"},
  {name:"Canned Foods",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0028-jJProD3XaojSeEIuT6ztTiQNWtivuG.jpg"},
  {name:"Tea & Beverages",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0023-QN63Tr2W9JrgajaMNyFsa6oKXcYmd9.jpg"},
  {name:"Rice & Pantry Staples",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0050-HJE0mb4lNWELOOHTWIk9PvK9cO7eo6.jpg"},
  {name:"Cooking Essentials",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0051-47SBVZPfAGqix7gdp8truAEdQ5FtTz.jpg"},
  {name:"Household & Personal Care",src:"https://tzcgmfqcbxgfgzwa.public.blob.vercel-storage.com/products/IMG-20261126-WA0040-Qt3R1578XXXwnN3yEop8eRuyNjPPs3.jpg"}
];

export default function Home() {
  return <><RecoveryLinkHandler/><main className="reference-home">
    <div className="reference-topbar"><span>◎ &nbsp;A Global Marketplace for Quality Everyday Products</span><div><a href="mailto:sales@adico-global.com">✉ &nbsp;sales@adico-global.com</a><a href="/sales-enquiry">☎ &nbsp;Contact Sales</a></div></div>
    <header className="reference-header"><Link href="/" className="reference-logo"><Image src="/adico-global-logo.svg" alt="ADICo Global — Connecting People. Creating Opportunities." width={320} height={96} priority unoptimized/></Link><nav aria-label="Main navigation"><Link className="active" href="/">Home</Link><Link href="/catalogue">Product Catalogue</Link><Link href="/retailer-interest">Become a Retailer</Link><Link href="/supplier-partnership">Supplier Partnership</Link><a href="#about">About ADICo Global</a><Link href="/sales-enquiry">Contact Sales</Link><Link className="search-link" href="/catalogue" aria-label="Search catalogue">⌕</Link></nav></header>
    <section className="reference-hero"><div className="reference-hero-copy"><p className="reference-kicker">ADICo GLOBAL</p><h1>ADICo Global</h1><h2>A Connected Marketplace<br/>for Everyday Products</h2><p>Quality consumer goods. Reliable supply.<br/>Business opportunities for approved retailers worldwide.</p><div className="reference-actions"><Link className="reference-primary" href="/catalogue">▣ &nbsp; Browse Product Catalogue <b>→</b></Link><Link className="reference-secondary" href="/retailer-interest">♟ &nbsp; Become a Retailer <b>→</b></Link></div></div><div className="reference-hero-products" aria-label="Selected ADICo catalogue products">{heroProducts.map((p)=><div className="reference-hero-product" key={p.name}><Image src={p.src} alt={p.name} fill sizes="(max-width: 700px) 24vw, 12vw" unoptimized style={{objectFit:"contain"}}/></div>)}</div></section>
    <section className="reference-benefits"><article><span>🛒</span><div><h3>Wide Product Range</h3><p>Everyday consumer goods for<br/>homes and businesses.</p></div></article><article><span>🤝</span><div><h3>Retailer Opportunities</h3><p>Partner with ADICo Global<br/>and grow your business.</p></div></article><article><span>▱</span><div><h3>Reliable Supply</h3><p>Consistent and quality-assured<br/>product distribution.</p></div></article><article><span>♢</span><div><h3>Trusted Global Partner</h3><p>A business platform owned<br/>and operated by ADICo.</p></div></article></section>
    <section className="reference-catalogue" id="about"><div className="reference-catalogue-heading"><div><h2>Our Product Catalogue</h2><i/></div><p>Prices are available upon enquiry. Contact our sales team for current<br className="desktop-only"/> pricing, product availability and ordering information.</p><Link href="/sales-enquiry" className="reference-contact">♧ &nbsp; Contact Sales for Price <b>→</b></Link></div><div className="reference-category-grid">{categories.map((c)=><Link href="/catalogue" className="reference-category" key={c.name}><div className="reference-category-image"><Image src={c.src} alt={c.name} fill sizes="(max-width: 650px) 45vw, 16vw" unoptimized style={{objectFit:"contain"}}/></div><strong>{c.name}</strong></Link>)}</div><div className="reference-all"><Link href="/catalogue">Browse All Products &nbsp; →</Link></div></section>
    <footer className="reference-footer"><div className="reference-footer-logo"><Image src="/adico-global-logo.svg" alt="ADICo Global" width={230} height={68} unoptimized/></div><div className="reference-quick"><h3>Quick Links</h3><div><Link href="/">Home</Link><Link href="/catalogue">Product Catalogue</Link><Link href="/retailer-interest">Become a Retailer</Link><Link href="/supplier-partnership">Supplier Partnership</Link><Link href="/sales-enquiry">Contact Sales</Link></div></div><div className="reference-social"><h3>Follow ADICo Global</h3><p>Social media channels coming soon</p></div><div className="reference-copyright">© {new Date().getFullYear()} ADICo Global.<br/>All Rights Reserved.</div></footer>
  </main></>;
}
