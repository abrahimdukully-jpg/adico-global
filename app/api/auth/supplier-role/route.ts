import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({error:"Sign in required."},{status:401});
  const { data: role } = await supabase.rpc("current_role");
  if (role === "supplier") return NextResponse.json({destination:"/supplier/products"});
  return NextResponse.json({error:"Supplier access has not been assigned to this account."},{status:403});
}
