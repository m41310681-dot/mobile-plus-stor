import {isAdmin,json} from "./_lib/auth.js";
export async function onRequestGet({request,env}) {
  if (!env.DB) return json({error:"پایگاه داده هنوز متصل نشده است."},503);
  const admin = new URL(request.url).searchParams.get("admin")==="1";
  if (admin && !await isAdmin(request,env)) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
  const query = admin
    ? "SELECT id,name,category,price,description,image,stock,active FROM products ORDER BY created_at DESC"
    : "SELECT id,name,category,price,description,image,stock,active FROM products WHERE active=1 ORDER BY created_at DESC";
  const {results=[]}=await env.DB.prepare(query).all();
  return json({products:results});
}
export async function onRequestPost({request,env}) {
  if (!await isAdmin(request,env)) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
  if (!env.DB) return json({error:"پایگاه داده هنوز متصل نشده است."},503);
  let p; try {p=await request.json();} catch{return json({error:"داده نامعتبر است."},400);}
  const name=String(p.name||"").trim(), category=String(p.category||"").trim();
  const price=Number(p.price), stock=Math.max(0,Math.floor(Number(p.stock)||0));
  if(!name||!category||!Number.isFinite(price)||price<0) return json({error:"نام، دسته‌بندی و قیمت معتبر الزامی است."},400);
  const result=await env.DB.prepare("INSERT INTO products(name,category,price,description,image,stock,active) VALUES(?,?,?,?,?,?,1)").bind(name,category,price,String(p.description||""),String(p.image||""),stock).run();
  return json({ok:true,id:result.meta.last_row_id},201);
}
export async function onRequestPut({request,env}) {
  if (!await isAdmin(request,env)) return json({error:"دسترسی غیرمجاز."},401);
  if (!env.DB) return json({error:"پایگاه داده هنوز متصل نشده است."},503);
  let p; try {p=await request.json();} catch{return json({error:"داده نامعتبر است."},400);}
  const id=Number(p.id), price=Number(p.price), stock=Math.max(0,Math.floor(Number(p.stock)||0));
  if(!id||!String(p.name||"").trim()||!String(p.category||"").trim()||!Number.isFinite(price)||price<0) return json({error:"اطلاعات محصول معتبر نیست."},400);
  await env.DB.prepare("UPDATE products SET name=?,category=?,price=?,description=?,image=?,stock=?,active=? WHERE id=?").bind(String(p.name).trim(),String(p.category).trim(),price,String(p.description||""),String(p.image||""),stock,p.active===false?0:1,id).run();
  return json({ok:true});
}
export async function onRequestDelete({request,env}) {
  if (!await isAdmin(request,env)) return json({error:"دسترسی غیرمجاز."},401);
  if (!env.DB) return json({error:"پایگاه داده هنوز متصل نشده است."},503);
  let p; try {p=await request.json();} catch{return json({error:"داده نامعتبر است."},400);}
  await env.DB.prepare("DELETE FROM products WHERE id=?").bind(Number(p.id)).run();
  return json({ok:true});
}
