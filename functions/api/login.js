import {makeSession,json} from "./_lib/auth.js";
export async function onRequestPost({request,env}) {
  if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) return json({error:"تنظیم رمز و کلید نشست در Cloudflare انجام نشده است."},503);
  let body; try { body=await request.json(); } catch { return json({error:"درخواست نامعتبر است."},400); }
  const supplied=String(body.password||"");
  if (supplied.length>256 || supplied!==env.ADMIN_PASSWORD) return json({error:"رمز عبور نادرست است."},401);
  const token=await makeSession(env.ADMIN_SESSION_SECRET);
  return new Response(JSON.stringify({ok:true}),{status:200,headers:{"Content-Type":"application/json","Cache-Control":"no-store","Set-Cookie":`mp_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`}});
}
