"use client";

import { createContext, useContext, useMemo, useState } from "react";

type CartProduct = { id: string; name: string; price: number; currency: string };
type CartLine = CartProduct & { quantity: number };
type CartContextValue = { lines: CartLine[]; add: (product: CartProduct) => void; change: (id: string, quantity: number) => void; remove: (id: string) => void };
const CartContext = createContext<CartContextValue | null>(null);

export function CatalogueCartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const value = useMemo<CartContextValue>(() => ({
    lines,
    add: product => setLines(current => {
      const found = current.find(line => line.id === product.id);
      return found ? current.map(line => line.id === product.id ? { ...line, quantity: Math.min(100, line.quantity + 1) } : line) : [...current, { ...product, quantity: 1 }];
    }),
    change: (id, quantity) => setLines(current => current.map(line => line.id === id ? { ...line, quantity } : line).filter(line => line.quantity > 0)),
    remove: id => setLines(current => current.filter(line => line.id !== id))
  }), [lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function AddToCartButton({ product }: { product: CartProduct }) {
  const cart = useContext(CartContext);
  if (!cart) return null;
  return <button type="button" className="primary" onClick={() => cart.add(product)}>Add to cart</button>;
}

export function CatalogueCartPanel({ customer }: { customer: boolean }) {
  const cart = useContext(CartContext);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!cart || !customer) return null;
  const currency = cart.lines[0]?.currency || "USD";
  const mixedCurrency = cart.lines.some(line => line.currency !== currency);
  const total = cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const money = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);

  async function checkout() {
    if (!cart || !cart.lines.length || mixedCurrency) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/payments/revolut/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart.lines.map(line => ({ productId: line.id, quantity: line.quantity })), customerName: name, customerEmail: email, deliveryAddress: address })
      });
      const result = await response.json();
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error || "Checkout could not be started.");
      window.location.assign(result.checkoutUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout could not be started.");
      setBusy(false);
    }
  }

  return <section className="catalogue-cart">
    <button type="button" className="primary" onClick={() => setOpen(!open)}>Your cart ({cart.lines.reduce((sum, line) => sum + line.quantity, 0)})</button>
    {open ? <div className="catalogue-cart-panel">
      <h2>Your shopping cart</h2>
      {!cart.lines.length ? <p>Your cart is empty. Add products from the catalogue.</p> : <>
        {cart.lines.map(line => <div className="catalogue-cart-line" key={line.id}>
          <div><strong>{line.name}</strong><p>{money(line.price)} each</p></div>
          <label>Qty <input type="number" min="1" max="100" value={line.quantity} onChange={event => cart.change(line.id, Math.max(1, Math.min(100, Number(event.target.value) || 1)))} /></label>
          <button type="button" onClick={() => cart.remove(line.id)}>Remove</button>
        </div>)}
        <p><strong>Subtotal: {money(total)}</strong></p>
        <p className="catalogue-status">Delivery charges, if applicable, must be confirmed by ADICo before fulfilment. The amount shown here is the product subtotal.</p>
        {mixedCurrency ? <p role="alert">Remove items priced in another currency before checkout.</p> : <>
          <label>Your full name<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
          <label>Delivery address<input value={address} onChange={e => setAddress(e.target.value)} autoComplete="street-address" /></label>
          {error ? <p role="alert">{error}</p> : null}
          <button type="button" className="primary" disabled={busy || !name.trim() || !email.trim() || !address.trim()} onClick={checkout}>{busy ? "Connecting to Revolut…" : "Continue to secure payment"}</button>
        </>}
      </>}
    </div> : null}
  </section>;
}
