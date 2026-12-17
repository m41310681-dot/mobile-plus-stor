const enc = new TextEncoder();
const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}
export async function makeSession(secret) {
  const payload = b64(enc.encode(JSON.stringify({exp:Date.now()+8*60*60*1000})));
  return payload+"."+await sign(payload,secret);
}
export async function isAdmin(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const token = cookie.split(";").map(x=>x.trim()).find(x=>x.startsWith("mp_admin="))?.slice(9);
  if (!token || !env.ADMIN_SESSION_SECRET) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || signature !== await sign(payload,env.ADMIN_SESSION_SECRET)) return false;
  try { return JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/"))).exp > Date.now(); } catch { return false; }
}
export const json = (data,status=200) => new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
