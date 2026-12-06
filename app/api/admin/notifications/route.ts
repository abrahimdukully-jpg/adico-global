import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function POST(request:Request){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const {data:role}=await s.rpc("current_role");if(role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
 const form=await request.formData();const id=String(form.get("id")??"");
 if(!uuid.test(id))return NextResponse.json({error:"Invalid notification."},{status:400});
 const {error}=await s.from("admin_notifications").update({read_at:new Date().toISOString()}).eq("id",id).eq("recipient_user_id",user.id);
 if(error)return NextResponse.json({error:"Could not update notification."},{status:400});
 return NextResponse.redirect(new URL("/admin/notifications",request.url),303);
}
