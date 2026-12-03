import Link from "next/link";
import SignInForm from "./sign-in-form";

export default function SignInPage() {
  return <main className="admin-page">
    <Link href="/">← ADICo Global</Link>
    <p className="eyebrow">Secure account access</p>
    <h1>Log in to ADICo Global</h1>
    <p>Use the same secure login for your authorised ADICo Global account. After sign-in, you will be directed to the workspace assigned to your account.</p>
    <SignInForm />
    <p><Link href="/forgot-password">Set up or reset your password</Link></p><p>Want to supply products through ADICo? <Link href="/supplier/register">Register as a supplier</Link>.</p>
    <p><small>Retailer access requires ADICo approval. Supplier product submissions are private and require an authorised supplier account. All products are reviewed by ADICo before publication.</small></p>
  </main>;
}
