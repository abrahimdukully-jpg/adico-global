"use client";
import { useEffect, useState } from "react";

export default function SalesEnquiryPage() {
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [product,setProduct]=useState("");
  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get("product");
    if (selected) setProduct(selected);
  }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement=event.currentTarget;
    setBusy(true); setNotice("");
    const payload=Object.fromEntries(new FormData(formElement).entries());
    payload.product_name=product;
    try {
      const response=await fetch("/api/sales-enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const result=await response.json();
      if(!response.ok) throw new Error(result.error||"Unable to submit your enquiry.");
      setNotice("Thank you. Your product price enquiry has been received. Our sales team will follow up.");
      formElement.reset(); setProduct("");
    } catch(error) { setNotice(error instanceof Error?error.message:"Something went wrong."); }
    finally { setBusy(false); }
  }
  return <main className="form-page"><a href="/catalogue" className="back">← Back to product catalogue</a><section className="form-card"><p className="eyebrow">ADICo Global · Sales</p><h1>Ask about product pricing</h1><p className="form-intro">Send our sales team a product enquiry for current pricing, availability and ordering information. Submitting this form does not place an order.</p>
  <form onSubmit={submit}>
    <label>Product<input value={product} onChange={e=>setProduct(e.target.value)} name="product_name" required minLength={2} maxLength={180} placeholder="Enter product name"/></label>
    <label>Full name<input name="full_name" required minLength={2} maxLength={120}/></label>
    <label>Email address<input name="email" type="email" required maxLength={254}/></label>
    <label>Country<select name="country_code" required defaultValue=""><option value="" disabled>Select country</option><option value="LR">Liberia</option><option value="NO">Norway</option></select></label>
    <label>Message (optional)<textarea name="message" rows={4} maxLength={1500} placeholder="Tell us the quantity or pack size you are interested in."/></label>
    <label className="consent"><input type="checkbox" name="consent_to_contact" value="true" required/> I agree that ADICo may contact me about this product enquiry.</label>
    <p className="privacy-link">Please read our <a href="/privacy">privacy notice</a> before submitting.</p>
    <button disabled={busy||product.trim().length<2}>{busy?"Submitting…":"Send sales enquiry"}</button>
    {notice&&<p role="status" className="notice">{notice}</p>}
  </form></section><footer className="form-footer">© {new Date().getFullYear()} ADICo Global. All rights reserved. · Connecting People. Creating Opportunities.</footer></main>;
}
