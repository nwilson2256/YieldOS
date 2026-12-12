import { createHmac, timingSafeEqual } from "node:crypto";
export function env(name){const v=process.env[name];if(!v)throw new Error("Missing environment variable: "+name);return v}
export async function db(path,{method="GET",body,prefer}={}){const base=env("SUPABASE_URL").replace(/\/$/,"");const key=env("SUPABASE_SERVICE_ROLE_KEY");const r=await fetch(base+"/rest/v1/"+path,{method,headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",...(prefer?{Prefer:prefer}:{})},body:body===undefined?undefined:JSON.stringify(body)});const raw=await r.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{data={raw}}if(!r.ok)throw new Error("Database error: "+(data?.message||data?.hint||raw||r.status));return data}
function secret(){return process.env.SESSION_SECRET||env("SUPABASE_SERVICE_ROLE_KEY")}
function sign(x){return createHmac("sha256",secret()).update(x).digest("base64url")}
export function sessionToken(){const exp=String(Math.floor(Date.now()/1000)+604800);return exp+"."+sign(exp)}
export function cookie(token,maxAge=604800){return "annex_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+maxAge}
export function authenticated(event){const cookies=(event.headers?.cookie||event.headers?.Cookie||"").split(";").map(x=>x.trim());const token=cookies.find(x=>x.startsWith("annex_session="))?.slice(14);if(!token)return false;const [exp,sig]=token.split(".");if(!exp||!sig||Number(exp)<=Date.now()/1000)return false;const a=Buffer.from(sig),b=Buffer.from(sign(exp));return a.length===b.length&&timingSafeEqual(a,b)}
export function validPin(value){const a=Buffer.from(String(value||"")),b=Buffer.from(env("ANNEX_STAFF_PIN"));return a.length===b.length&&timingSafeEqual(a,b)}
export function json(statusCode,body,headers={}){return{statusCode,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers},body:JSON.stringify(body)}}
export function body(event){try{return JSON.parse(event.body||"{}")}catch{return{}}}
export function method(allowed){return json(405,{error:"Use "+allowed+"."},{Allow:allowed})}
