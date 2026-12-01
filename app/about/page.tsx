import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
  return <main className="reference-home">
    <div className="reference-topbar"><span>◎ &nbsp;A Global Marketplace for Quality Everyday Products</span><div><a href="mailto:sales@adico-global.com">✉ &nbsp;sales@adico-global.com</a><a href="/sales-enquiry">☎ &nbsp;Contact Sales</a></div></div>
    <header className="reference-header"><Link href="/" className="reference-logo"><Image src="/adico-global-logo.svg" alt="ADICo Global — Connecting People. Creating Opportunities." width={320} height={96} priority unoptimized/></Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/catalogue">Product Catalogue</Link><Link href="/retailer-interest">Become a Retailer</Link><Link href="/supplier-partnership">Supplier Partnership</Link><Link className="active" href="/about">About ADICo Global</Link><Link href="/sales-enquiry">Contact Sales</Link><Link className="search-link" href="/catalogue" aria-label="Search catalogue">⌕</Link></nav></header>

    <section className="reference-hero" style={{gridTemplateColumns:"1fr",minHeight:"270px",background:"linear-gradient(110deg,#303941,#4b535a)"}}>
      <div className="reference-hero-copy"><p className="reference-kicker">WHO WE ARE</p><h1>About ADICo Global</h1><h2>Connecting People. Creating Opportunities.</h2><p>A connected marketplace bringing quality everyday products and retail opportunities together.</p><div className="reference-actions"><Link className="reference-primary" href="/catalogue">Browse Product Catalogue <b>→</b></Link><Link className="reference-secondary" href="/retailer-interest">Become a Retailer <b>→</b></Link></div></div>
    </section>

    <section className="reference-catalogue" style={{paddingTop:"42px",paddingBottom:"42px"}}>
      <div style={{maxWidth:"1100px",margin:"0 auto"}}>
        <div className="reference-catalogue-heading" style={{display:"block",marginBottom:"26px"}}><h2>Who We Are</h2><i/><p style={{textAlign:"left",maxWidth:"900px",marginTop:"18px",fontSize:"17px",lineHeight:1.75}}>ADICo Global is a connected marketplace owned and operated by ADICo (Abrahim Dukully Investment Company). We bring consumers, products and independent retailers together through a practical business platform focused on everyday goods and dependable distribution.</p></div>
        <div className="about-grid">
          <article><span>◎</span><h3>Our Mission</h3><p>To connect people with quality everyday products and create accessible, responsible retail opportunities across markets.</p></article>
          <article><span>◇</span><h3>Our Vision</h3><p>To build a trusted, adaptable marketplace that helps communities and businesses participate in a wider network of trade.</p></article>
          <article><span>↗</span><h3>Our Approach</h3><p>We coordinate product supply, customer enquiries and approved retailer relationships, with market operations shaped by local requirements.</p></article>
        </div>
      </div>
    </section>

    <section className="about-model"><div><p className="about-eyebrow">HOW THE MARKETPLACE WORKS</p><h2>A practical retail partnership</h2><p>ADICo Global focuses on working with approved retailers. ADICo provides the product and operating framework, while retailers connect products with customers through online channels and physical shops where permitted.</p><p>Retail applications are reviewed before approval. Product availability, pricing, delivery arrangements and the services available can vary by market.</p><Link className="reference-primary" href="/retailer-interest">Explore Retailer Opportunities &nbsp; →</Link></div><div className="about-model-card"><h3>Our commitments</h3><ul><li>Clear retailer application and approval process</li><li>Product information and pricing confirmed through official channels</li><li>Responsible market-by-market operations</li><li>Customer and retailer enquiries handled by the ADICo Global team</li></ul></div></section>

    <section className="about-market"><h2>Built for markets, guided by responsibility</h2><p>ADICo Global is being developed with an initial focus on Liberia and Norway, with the ambition to expand into additional markets as operational capacity and local requirements allow. Product eligibility, logistics, consumer protection, tax and other legal obligations are considered market by market.</p><div className="about-cta"><div><h3>Let’s create opportunities together.</h3><p>Explore our products or enquire about becoming an approved ADICo Global retailer.</p></div><div><Link href="/catalogue">View Product Catalogue →</Link><Link href="/sales-enquiry">Contact Sales →</Link></div></div></section>

    <footer className="reference-footer"><div className="reference-footer-logo"><Image src="/adico-global-logo-footer.svg" alt="ADICo Global" width={230} height={68} unoptimized/></div><div className="reference-quick"><h3>Quick Links</h3><div><Link href="/">Home</Link><Link href="/catalogue">Product Catalogue</Link><Link href="/retailer-interest">Become a Retailer</Link><Link href="/supplier-partnership">Supplier Partnership</Link><Link href="/about">About ADICo Global</Link><Link href="/sales-enquiry">Contact Sales</Link></div></div><div className="reference-social"><h3>Follow ADICo Global</h3><div className="reference-social-icons"><a className="social-facebook" href="https://www.facebook.com/ADICOgroup" target="_blank" rel="noopener noreferrer" aria-label="Follow ADICo on Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H6.8v3.2h2.9V21h3.7Z"/></svg></a></div></div><div className="reference-copyright">© {new Date().getFullYear()} ADICo Global.<br/>All Rights Reserved.</div></footer>
  </main>;
}
