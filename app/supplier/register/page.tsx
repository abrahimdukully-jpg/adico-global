"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
const countryCodes=["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"];
const types=[["manufacturer","Manufacturer"],["wholesaler","Wholesaler"],["distributor","Distributor"],["trading_company","Trading company"],["other","Other"]];
export default function SupplierRegisterPage(){
 const router=useRouter();const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setNotice("");
 const f=new FormData(e.currentTarget);const email=String(f.get("email")??"").trim().toLowerCase();const password=String(f.get("password")??"");const full_name=String(f.get("contact_name")??"").trim();const company=String(f.get("company_name")??"").trim();const country=String(f.get("country_code")??"");const type=String(f.get("supplier_type")??"");
 try{
  const supabase=createClient();
  const {data,error:signupError}=await supabase.auth.signUp({email,password,options:{data:{full_name,account_type:"supplier",supplier_company_name:company,supplier_country_code:country,supplier_type:type,supplier_phone:String(f.get("phone")??"").trim(),supplier_website:String(f.get("website")??"").trim(),supplier_consent:"true"}}});
  if(signupError)throw signupError;
  if(data.session){setNotice("Your supplier application has been received. ADICo will verify your company and country before activating supplier access.");router.push("/supplier/application");router.refresh();}
  else setNotice("Your account has been created. Check your email to confirm your address, then log in. Your supplier application is awaiting ADICo review. You can check its status after signing in.");
  (e.currentTarget as HTMLFormElement).reset();
 }catch(err){setError(err instanceof Error?err.message:"Registration could not be completed. Please try again.");}finally{setBusy(false);}
 }
 return <main className="form-page"><Link className="back" href="/">← ADICo Global</Link><section className="form-card supplier-form"><p className="eyebrow">ADICo local supplier network</p><h1>Register as a supplier</h1><p className="form-intro">Create an account and apply to supply products through ADICo in your registered country. Your application is subject to company, identity and country verification. Supplier access is not activated until ADICo approves it.</p>
 <form onSubmit={submit}><h2>Company details</h2>
 <label>Registered company name<input name="company_name" required minLength={2} maxLength={180}/></label>
 <div className="supplier-two"><label>Country of registration<select name="country_code" required defaultValue=""><option value="" disabled>Select country</option>{countryCodes.map(code=><option key={code} value={code}>{new Intl.DisplayNames(["en"],{type:"region"}).of(code)||code}</option>)}</select></label><label>Supplier type<select name="supplier_type" required defaultValue=""><option value="" disabled>Select type</option>{types.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
 <h2>Account contact</h2><label>Contact person's full name<input name="contact_name" required minLength={2} maxLength={120}/></label>
 <div className="supplier-two"><label>Business email<input name="email" type="email" required maxLength={254} autoComplete="email"/></label><label>Telephone / WhatsApp<input name="phone" maxLength={60}/></label></div>
 <label>Company website (optional)<input name="website" type="url" placeholder="https://" maxLength={300}/></label>
 <h2>Secure login</h2><label>Password<input name="password" type="password" minLength={10} required autoComplete="new-password"/><small>Use at least 10 characters.</small></label>
 <label className="consent"><input type="checkbox" name="consent" required/> I confirm that I am authorised to represent this company and agree that ADICo may contact me to verify this application.</label>
 <p className="privacy-link">Read the <Link href="/privacy">ADICo privacy notice</Link>. Suppliers can only supply retailers in their own approved country. Supplier and retailer identities remain confidential from each other.</p>
 <button disabled={busy}>{busy?"Creating account…":"Create supplier account & apply"}</button>
 {error&&<p role="alert" className="notice">{error}</p>}{notice&&<p role="status" className="notice">{notice}</p>}
 </form><p>Already registered? <Link href="/sign-in">Log in</Link></p></section><footer className="form-footer">© {new Date().getFullYear()} ADICo Global · Connecting People. Creating Opportunities.</footer></main>;
}
