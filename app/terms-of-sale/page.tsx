import Link from "next/link";

export const metadata = {
  title: "Terms of Sale | ADICo Global",
  description: "Terms that apply to purchases made through ADICo Global."
};

export default function TermsOfSalePage() {
  return (
    <main className="form-page">
      <Link href="/" className="back">← ADICo Global</Link>
      <article className="form-card">
        <p className="eyebrow">ADICo Global · Customer information</p>
        <h1>Terms of Sale</h1>
        <p className="form-intro">
          These terms describe the general conditions for purchases offered through ADICo Global.
          They are intended as a clear starting point for customers. Mandatory consumer rights under
          the law that applies to your purchase always take priority over any conflicting term here.
        </p>
        <p><strong>Operator:</strong> Abrahim Dukully Investment Company (ADICo), operating the ADICo Global marketplace.</p>
        <p><strong>Website:</strong> <a href="https://adico-global.com">adico-global.com</a></p>
        <p><strong>Effective date:</strong> 7 December 2026</p>

        <h2>1. Scope and country availability</h2>
        <p>ADICo Global offers products in selected countries. A product is available for purchase only where the website expressly indicates that it is available. Product availability, delivery options, currency, taxes and mandatory consumer rights may differ by country. These terms apply together with any country-specific information shown before checkout.</p>
        
        <h2>2. Product information and prices</h2>
        <p>We aim to ensure that product descriptions, images, prices and availability are accurate and current. Images are illustrative where indicated. The product prices shown at checkout include ADICo delivery costs, and no separate delivery fee is added. The currency and any taxes or other legally required charges applicable to your market will be shown before you confirm payment. If information is materially incorrect, we will contact you before proceeding and you may decline the corrected order.</p>
        <p>Prices are not guaranteed until an order is accepted. We will not increase the agreed price after order acceptance unless you expressly agree or the change is permitted by applicable law.</p>

        <h2>3. Orders and order acceptance</h2>
        <p>Submitting an order is an offer to purchase the selected products. An automated receipt or payment authorisation does not by itself mean that ADICo has accepted the order. The order is accepted when we send an order confirmation stating that it has been accepted. We may decline or cancel an order where a product is unavailable, a pricing or listing error has occurred, payment cannot be confirmed, delivery cannot lawfully be made, or fraud or misuse is reasonably suspected. If payment has already been captured for an order we do not fulfil, we will arrange a refund to the original payment method, subject to applicable law.</p>

        <h2>4. Payment</h2>
        <p>Available payment methods are displayed at checkout and may vary by country. Payment must be completed using a method offered for the relevant order. Payments may be processed by an independent payment service provider. That provider may apply its own terms and privacy notice to the payment process. ADICo does not ask customers to send card details, passwords or one-time security codes by email or through the sales enquiry form.</p>
        <p>An order is not treated as paid until the payment provider confirms the transaction. If a payment is pending, declined or reversed, we may pause or cancel fulfilment and will communicate the status where contact details are available.</p>

        <h2>5. Delivery, collection and risk</h2>
        <p>Available delivery or collection methods, charges and estimated times will be shown before an order is placed or communicated in the order confirmation. Delivery estimates are not guarantees unless expressly stated. We will notify you if we become aware of a material delay and explain the options available under applicable law.</p>
        <p>Responsibility for loss or damage during delivery is determined by the consumer law that applies to the purchase. Nothing in these terms transfers risk to a consumer earlier than the law permits. Where collection is offered, the collection location and instructions will be provided with the order.</p>

        <h2>6. Cancellation and right of withdrawal</h2>
        <p>Your right to cancel an order before dispatch and any statutory right to withdraw from a distance purchase depend on the law applicable to the transaction and the type of product. Where a statutory withdrawal period applies, we will provide the required information and instructions with the order. Certain products or circumstances may be excluded from withdrawal by law, but an exclusion will apply only where legally valid and properly disclosed.</p>
        <p>To request cancellation, contact ADICo using the contact instructions supplied in your order confirmation as soon as possible. A request does not affect any mandatory statutory rights.</p>

        <h2>7. Returns, faulty goods and refunds</h2>
        <p>Customers retain all mandatory rights relating to defective, damaged, incorrect or non-conforming goods under applicable law. If an item arrives damaged, is incorrect, or appears faulty, notify us promptly and provide the order reference and a description of the issue. Photographs may help us assess the matter but are not a condition for exercising a legal right where the law says otherwise.</p>
        <p>Where a refund is due, it will normally be made using the original payment method unless another method is agreed or required by law. The timing of a refund depends on the payment provider and applicable legal deadlines. Return shipping costs and responsibility for them will be handled in accordance with applicable law and the reason for the return. We will provide return or collection instructions where needed.</p>

        <h2>8. Complaints and customer support</h2>
        <p>For a question about a product or a sales enquiry, use the <Link href="/sales-enquiry">ADICo sales enquiry form</Link>. For a complaint, cancellation, return or refund request, use the support contact instructions included in your order confirmation and quote your order reference. ADICo is setting up the sales email address sales@adico-global.com; it should not be used until it is confirmed active. We will publish the active customer-support contact details on this page when available.</p>

        <h2>9. Retailers and marketplace fulfilment</h2>
        <p>ADICo Global may work with approved local retailers and fulfilment partners to make products available in supported countries. These arrangements do not remove or reduce the customer's statutory rights against the seller responsible for the transaction. The seller and any relevant fulfilment details will be identified in the checkout information or order confirmation. Retailer participation does not authorise a retailer to change the price or terms of an accepted customer order without proper authority.</p>

        <h2>10. Personal information</h2>
        <p>Personal information used to process an order is handled in accordance with the <Link href="/privacy">ADICo privacy notice</Link> and applicable data-protection law. Payment card and account credentials should be entered only into the payment provider's secure payment interface.</p>

        <h2>11. Liability and events outside our control</h2>
        <p>Nothing in these terms excludes or limits liability where exclusion or limitation is prohibited by law, including liability for fraud, intentional misconduct, or mandatory consumer rights. We are not responsible for delay caused by events beyond our reasonable control, but this does not remove any remedies available to you under applicable law.</p>

        <h2>12. Applicable law and disputes</h2>
        <p>The law applicable to a purchase depends on the country of sale and the customer's mandatory consumer protections. A choice of law or dispute-resolution process will not deprive a consumer of protections that cannot lawfully be excluded. Where a dispute cannot be resolved directly, consumers may use the competent consumer-protection or dispute-resolution bodies available in their country.</p>

        <h2>13. Changes to these terms</h2>
        <p>We may update these terms from time to time. The version applicable to an order is the version presented to you when you place that order, unless a change is required by law or you agree otherwise. The effective date at the top of this page identifies the current published version.</p>

        <h2>14. Contact</h2>
        <p>For product and sales questions, use the <Link href="/sales-enquiry">Sales Enquiry form</Link>. For order-specific support, please use the contact details provided in your order confirmation. The email sales@adico-global.com is reserved for ADICo customer service but is not yet active; please do not rely on it until this page is updated to confirm activation.</p>
        <p><Link href="/">Return to ADICo Global</Link></p>
      </article>
    </main>
  );
}
