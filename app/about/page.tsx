import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="about-page">
      <div className="about-utility">
        <span>◉ &nbsp;A Global Marketplace for Quality Everyday Products</span>
        <div><a href="mailto:sales@adico-global.com">sales@adico-global.com</a><Link href="/sales-enquiry">Contact Sales</Link></div>
      </div>
      <header className="about-header">
        <Link href="/" className="about-brand" aria-label="ADICo Global home">
          <Image src="/adico-global-logo.svg" alt="ADICo Global — Connecting People. Creating Opportunities." width={320} height={96} priority unoptimized />
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/">Home</Link><Link href="/catalogue">Product Catalogue</Link><Link href="/retailer-interest">Become a Retailer</Link><Link href="/supplier-partnership">Supplier Partnership</Link><Link className="current" href="/about" aria-current="page">About ADICo Global</Link><Link href="/sales-enquiry">Contact Sales</Link>
        </nav>
      </header>

      <section className="about-hero">
        <p className="about-label">ABOUT ADICo GLOBAL</p>
        <h1>Connecting People.<br/><em>Creating Opportunities.</em></h1>
        <p>ADICo Global is a connected marketplace for quality everyday products and approved retail opportunities.</p>
        <div className="about-buttons"><Link href="/catalogue">Explore the Product Catalogue <span>→</span></Link><Link href="/retailer-interest">Become a Retailer <span>→</span></Link></div>
      </section>

      <section className="about-content">
        <div className="about-intro">
          <p className="about-label">WHO WE ARE</p>
          <h2>A marketplace owned and operated by ADICo</h2>
          <p>ADICo Global is the marketplace platform of ADICo (Abrahim Dukully Investment Company). It brings customers, everyday consumer products and independent retailers together through an organised retail network.</p>
          <p>Our focus is on making product access and retail participation more straightforward, while building relationships with approved retailers and supporting responsible distribution.</p>
        </div>
        <div className="about-pillars">
          <article><span>01</span><h3>Our Mission</h3><p>Connect people with quality everyday products and create practical retail opportunities.</p></article>
          <article><span>02</span><h3>Our Vision</h3><p>Build a trusted marketplace that can serve communities and businesses across multiple markets.</p></article>
          <article><span>03</span><h3>Our Values</h3><p>Reliability, responsible business, clear communication and respect for local requirements.</p></article>
        </div>
      </section>

      <section className="about-partnership">
        <div><p className="about-label">OUR RETAIL MODEL</p><h2>Working together with approved retailers</h2><p>ADICo Global is designed to work with approved retailers who serve customers through online channels and physical shops where permitted. ADICo provides the product and operating framework; retailers help make products accessible in their markets.</p><p>Retail applications are reviewed before approval. Product range, pricing, stock, delivery arrangements and available services depend on the market and are confirmed through official ADICo Global channels.</p><Link href="/retailer-interest">Apply to become a retailer&nbsp; →</Link></div>
        <aside><h3>What guides our work</h3><ul><li>Clear retailer application and approval</li><li>Reliable product information</li><li>Responsible market-by-market operations</li><li>Responsive customer and retailer support</li></ul></aside>
      </section>

      <section className="about-markets">
        <p className="about-label">OUR MARKETS</p><h2>Built for local markets, with a global outlook</h2>
        <p>ADICo Global is being developed with an initial focus on Liberia and Norway, with the ambition to expand as operational capacity allows. Product eligibility, logistics, consumer protection, tax and other legal requirements are assessed market by market.</p>
        <div className="about-contact"><div><h3>Let’s create opportunities together.</h3><p>Explore our products or speak with our team about retail opportunities.</p></div><div><Link href="/catalogue">Browse Products →</Link><Link href="/sales-enquiry">Contact Sales →</Link></div></div>
      </section>

      <footer className="about-footer">
        <Link href="/" className="about-footer-logo"><Image src="/adico-global-logo-footer.svg" alt="ADICo Global" width={230} height={68} unoptimized /></Link>
        <div><h3>Quick Links</h3><nav><Link href="/">Home</Link><Link href="/catalogue">Product Catalogue</Link><Link href="/retailer-interest">Become a Retailer</Link><Link href="/supplier-partnership">Supplier Partnership</Link><Link href="/about">About ADICo Global</Link><Link href="/sales-enquiry">Contact Sales</Link></nav></div>
        <div className="about-follow"><h3>Follow ADICo Global</h3><a href="https://www.facebook.com/ADICOgroup" target="_blank" rel="noopener noreferrer" aria-label="ADICo on Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H6.8v3.2h2.9V21h3.7Z"/></svg></a></div>
        <small>© {new Date().getFullYear()} ADICo Global. All Rights Reserved.</small>
      </footer>
    </main>
  );
}
