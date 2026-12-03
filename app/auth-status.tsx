"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";

export default function AuthStatus(){
 const [email,setEmail]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const router=useRouter();
 useEffect(()=>{
  const supabase=createClient();
  let alive=true;
  supabase.auth.getUser().then(({data})=>{if(alive)setEmail(data.user?.email??null)});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
   if(alive)setEmail(session?.user?.email??null);
  });
  return()=>{alive=false;subscription.unsubscribe()};
 },[]);
 async function signOut(){
  setBusy(true);
  const {error}=await createClient().auth.signOut();
  setBusy(false);
  if(error)return;
  setEmail(null);
  router.replace("/");
  router.refresh();
 }
 return <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:14,padding:"10px 5vw",borderBottom:"1px solid #e8e4dc",background:"#fff",fontSize:13}}>
  {email?<><span style={{color:"#555"}}>Signed in as {email}</span><button type="button" onClick={signOut} disabled={busy} style={{background:"#173b70",color:"#fff",border:0,borderRadius:6,padding:"8px 14px",fontWeight:600,cursor:"pointer"}}>{busy?"Signing out…":"Sign out"}</button></>:<Link href="/sign-in" style={{color:"#173b70",fontWeight:600,textDecoration:"none"}}>Sign in</Link>}
 </div>;
}
