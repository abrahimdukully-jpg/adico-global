import Image from "next/image";
import Link from "next/link";
import RecoveryLinkHandler from "./recovery-link-handler";

const benefits = [
  { icon: "◈", title: "Quality products", copy: "Everyday consumer goods selected for homes, shops and businesses." },
  { icon: "♧", title: "Retailer opportunities", copy: "Join an approved network and grow your business with ADICo." },
  { icon: "⇄", title: "Reliable supply", copy: "A coordinated marketplace with clear commercial processes." },
  { icon: "◎", title: "Growing markets", copy: "Launching in Liberia and Norway, with a global outlook." }
];
const categories = [
  ["Biscuits & snacks", "Everyday treats and packaged snacks"],
  ["Canned foods", "Convenient pantry essentials"],
  ["Tea & beverages", "Drinks and hot beverage products"],
  ["Pasta & staples", "Everyday cooking essentials"],
  ["Infant nutrition", "Selected baby and child nutrition products"],
  ["Household & personal care", "Products for daily home and personal needs"]
];

export default function Home() {
  return <><RecoveryLinkHandler /><main className="site-shell">
    <div className="utility-bar"><span>◉ &nbsp;A global marketplace for everyday products</span><div><Link href="/retailer-interest">Retailer portal</Link><Link href="/sales-enquiry">Contact sales</Link><Link href="/supplier-partnership">Supplier partnerships</Link></div></div>
    <header className="site-header"><Link href="/" className="logo-link"><Image src="/adico-global-logo.svg" alt="ADICo Global — Connecting People. Creating Opportunities." width={360} height={95} priority /></Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/catalogue">Product catalogue</Link><Link href="/retailer-interest">Become a retailer</Link><Link href="/supplier-partnership">Our partners</Link><a href="#about">About ADICo</a><Link href="/sales-enquiry">Contact</Link></nav></header>
    <section className="hero-modern"><div className="hero-copy"><p className="eyebrow">A connected commerce network</p><h1>Everyday products.<br/><span>Global opportunities.</span></h1><p>ADICo Global is a marketplace owned and operated by ADICo, connecting customers and approved retailers with quality everyday products across markets.</p><div className="hero-actions"><Link className="btn-gold" href="/catalogue">Browse product catalogue <span>→</span></Link><Link className="btn-outline" href="/retailer-interest">Become a retailer <span>→</span></Link></div><div className="hero-meta"><span>Launching in Liberia and Norway</span><span>Connecting people. Creating opportunities.</span></div></div><div className="hero-art"><div className="globe-orbit"><span>ADICo</span><b>GLOBAL</b><small>COMMERCE NETWORK</small></div><div className="floating-card card-one"><i>✦</i><span>Retailer network</span></div><div className="floating-card card-two"><i>↗</i><span>Market opportunities</span></div></div></section>
    <section className="benefit-strip">{benefits.map((b)=><article key={b.title}><span className="benefit-icon">{b.icon}</span><div><h2>{b.title}</h2><p>{b.copy}</p></div></article>)}</section>
    <section className="category-section" id="about"><div className="section-heading"><div><p className="eyebrow">Explore the marketplace</p><h2>Products for everyday life</h2><p>Discover the product categories currently being introduced to the ADICo Global catalogue.</p></div><Link href="/catalogue" className="text-link">View full catalogue →</Link></div><div className="category-grid">{categories.map(([name,copy],i)=><Link href="/catalogue" className="category-card" key={name}><span className="category-count">0{i+1}</span><div className="category-symbol">{["▤","◉","◌","〰","♡","✧"][i]}</div><h3>{name}</h3><p>{copy}</p><span className="category-arrow">Explore category →</span></Link>)}</div></section>
    <section className="retailer-cta"><div><p className="eyebrow">Grow with ADICo Global</p><h2>Build your business with a connected marketplace.</h2><p>We welcome retailer enquiries from eligible markets. Applications are reviewed before approval and onboarding.</p></div><Link href="/retailer-interest" className="btn-gold">Apply to become a retailer →</Link></section>
    <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><Image src="/adico-global-logo.svg" alt="ADICo Global" width={300} height={80}/><p>Connecting People. Creating Opportunities.</p></div><div><h3>Explore</h3><Link href="/">Home</Link><Link href="/catalogue">Product catalogue</Link><Link href="/retailer-interest">Become a retailer</Link></div><div><h3>Business</h3><Link href="/supplier-partnership">Supplier partnerships</Link><Link href="/sales-enquiry">Contact sales</Link><Link href="/sign-in">Administrator sign in</Link></div><div><h3>Information</h3><Link href="/privacy">Privacy notice</Link><span>Country availability is subject to local requirements.</span></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} ADICo Global. All rights reserved.</span><span>Owned and operated by ADICo</span></div></footer>
  </main></>;
}
