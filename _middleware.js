// Cloudflare Pages Function middleware: server-side password gate.
// Password is never sent to the browser. Session cookie is HttpOnly + Secure.
const SALT = "ClkTSNY+jTHXlUwWBIEM2w==";
const PASSWORD_HASH = "lk5mn4RlbqZznfENizC+uWZMv620i5F4b1aGa4Xowr8=";
const SIGNING_SECRET = "Wz4v52o4m79yhcxdvnunVDTwQNISUOz7VYy0Q0jtLkA";
const ITERATIONS = 600000;
const encoder = new TextEncoder();
function b64url(bytes) {
  let s = ""; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromB64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
async function passwordOK(password) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:fromB64(SALT),iterations:ITERATIONS,hash:"SHA-256"}, key, 256);
  const a = new Uint8Array(bits), b = fromB64(PASSWORD_HASH);
  if (a.length !== b.length) return false;
  let diff = 0; for (let i=0;i<a.length;i++) diff |= a[i]^b[i];
  return diff === 0;
}
async function sign(value) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(SIGNING_SECRET), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC",key,encoder.encode(value)));
}
async function validSession(cookie) {
  if (!cookie) return false;
  const token = cookie.split(";").map(x=>x.trim()).find(x=>x.startsWith("bbm_session="))?.slice(12);
  if (!token) return false;
  const parts=token.split("."); if(parts.length!==2) return false;
  const [exp,sig]=parts; if(!/^\d+$/.test(exp)||Number(exp)<Math.floor(Date.now()/1000)) return false;
  return (await sign(exp))===sig;
}
function cookie(value,maxAge) {
  return `bbm_session=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
export async function onRequest({request, next}) {
  const url = new URL(request.url);
  if (url.pathname === "/api/login" && request.method === "POST") {
    let body; try { body=await request.json(); } catch { return new Response("Bad request",{status:400}); }
    if (typeof body.password !== "string" || body.password.length > 200 || !(await passwordOK(body.password))) {
      return new Response("Unauthorized",{status:401,headers:{"Cache-Control":"no-store"}});
    }
    const exp=Math.floor(Date.now()/1000)+43200;
    const token=exp+"."+await sign(String(exp));
    return new Response("OK",{status:200,headers:{"Set-Cookie":cookie(token,43200),"Cache-Control":"no-store"}});
  }
  if (url.pathname === "/api/logout" && request.method === "POST") {
    return new Response("OK",{status:200,headers:{"Set-Cookie":cookie("",0),"Cache-Control":"no-store"}});
  }
  if (url.pathname === "/login.html" || url.pathname === "/style.css" || url.pathname === "/favicon.ico") return next();
  if (!(await validSession(request.headers.get("Cookie")||""))) {
    return Response.redirect(new URL("/login.html",request.url),302);
  }
  const response=await next();
  const headers=new Headers(response.headers);
  headers.set("Cache-Control","private, no-store, max-age=0");
  headers.set("X-Content-Type-Options","nosniff");
  headers.set("Referrer-Policy","strict-origin-when-cross-origin");
  headers.set("X-Frame-Options","DENY");
  headers.set("Permissions-Policy","camera=(), microphone=(), geolocation=()");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
