import {readFile} from 'node:fs/promises';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {publicSeoPage} from './seo.mjs';

function r2Config(){const c={account:process.env.R2_ACCOUNT_ID,access:process.env.R2_ACCESS_KEY_ID,secret:process.env.R2_SECRET_ACCESS_KEY,bucket:process.env.R2_BUCKET_NAME};if(Object.values(c).some(v=>!v))throw Error('Configure R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME in Vercel.');return c;}
const sha256=value=>createHash('sha256').update(value).digest('hex');
const hmac=(key,value)=>createHmac('sha256',key).update(value).digest();
const awsEncode=value=>encodeURIComponent(value).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
function r2Path(key){return '/'+key.split('/').map(awsEncode).join('/');}
function r2Query(params){return Object.entries(params).map(([k,v])=>[awsEncode(k),awsEncode(String(v))]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]<b[1]?-1:a[1]>b[1]?1:0).map(x=>x.join('=')).join('&');}
function r2SigningKey(secret,date){return hmac(hmac(hmac(hmac('AWS4'+secret,date),'auto'),'s3'),'aws4_request');}
function r2Presign(method,key,query={},expires=3600){
 const c=r2Config(),host=c.account+'.r2.cloudflarestorage.com',stamp=new Date().toISOString().replace(/[:-]|\.\d{3}/g,''),date=stamp.slice(0,8),scope=date+'/auto/s3/aws4_request';
 const params={...query,'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':c.access+'/'+scope,'X-Amz-Date':stamp,'X-Amz-Expires':expires,'X-Amz-SignedHeaders':'host'};
 const canonical=[method,r2Path(c.bucket+'/'+key),r2Query(params),'host:'+host+'\n','host','UNSIGNED-PAYLOAD'].join('\n'),toSign=['AWS4-HMAC-SHA256',stamp,scope,sha256(canonical)].join('\n');
 const signature=createHmac('sha256',r2SigningKey(c.secret,date)).update(toSign).digest('hex');return 'https://'+host+r2Path(c.bucket+'/'+key)+'?'+r2Query({...params,'X-Amz-Signature':signature});
}
async function r2Request(method,key,query={},body=''){
 const c=r2Config(),host=c.account+'.r2.cloudflarestorage.com',stamp=new Date().toISOString().replace(/[:-]|\.\d{3}/g,''),date=stamp.slice(0,8),scope=date+'/auto/s3/aws4_request',payload=sha256(body),headers={'x-amz-content-sha256':payload,'x-amz-date':stamp};
 if(body)headers['content-type']='application/xml';const signed=[...Object.keys(headers),'host'].sort(),canonicalHeaders=signed.map(k=>k+':'+(k==='host'?host:headers[k])+'\n').join(''),canonical=[method,r2Path(c.bucket+'/'+key),r2Query(query),canonicalHeaders,signed.join(';'),payload].join('\n');
 const toSign=['AWS4-HMAC-SHA256',stamp,scope,sha256(canonical)].join('\n'),signature=createHmac('sha256',r2SigningKey(c.secret,date)).update(toSign).digest('hex');
 headers.authorization='AWS4-HMAC-SHA256 Credential='+c.access+'/'+scope+', SignedHeaders='+signed.join(';')+', Signature='+signature;
 const response=await fetch('https://'+host+r2Path(c.bucket+'/'+key)+(Object.keys(query).length?'?'+r2Query(query):''),{method,headers,body:body||undefined,signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('R2 storage request failed ('+response.status+'): '+(await response.text()).slice(0,250));return response;
}
const assetRoot=fileURLToPath(new URL('../site-assets/',import.meta.url));
const guild='1541287033337675826',adminRole='1541289675862573206';
const defaults=['open','available','available','delivering','available','open'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.json':'application/json; charset=utf-8'};
const publicAssets=new Set(['/style.css','/login.js','/assets/logo.webp','/assets/banner.webp','/assets/nox-atmosphere.svg','/assets/cairo.ttf']);
const security={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; style-src 'self' 'sha256-j6i9UMHkRfYthu2d1Auxoqvo6lnuHiMkzZCUX1rZfIw='; script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com https://*.r2.cloudflarestorage.com; frame-src https://challenges.cloudflare.com https://*.cloudflare.com; img-src 'self' https://cdn.discordapp.com; media-src 'self' https://github.com https://*.githubusercontent.com https://*.amazonaws.com https://*.r2.cloudflarestorage.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"};
const withAnalytics=(data,extension)=>extension==='.html'?data.toString('utf8').replace('</head>','<script defer src="/_vercel/insights/script.js"></script></head>'):data;
export function createApp({redis,discordFetch=(...args)=>fetch(...args),turnstileFetch=(...args)=>fetch(...args)}){
 return async function handle(request){
  const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
  const redirect=(target,cookies=[])=>{const headers=new Headers({...security,Location:target});for(const cookie of cookies)headers.append('Set-Cookie',cookie);return new Response(null,{status:302,headers});};
  const url=new URL(request.url),route=url.pathname;
  const origin=(process.env.PUBLIC_URL||'').replace(/\/$/,'');
  if(!/^https:\/\/[^/]+$/.test(origin))return json(503,{error:'Set PUBLIC_URL to the production HTTPS address in Vercel Settings.'});
  const key=value=>(process.env.REDIS_PREFIX||'nox:production:')+value;
  const cookie=(name)=>request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||'';
  const ready=Boolean(process.env.DISCORD_CLIENT_ID&&process.env.DISCORD_CLIENT_SECRET);
  const clearState=state=>`oauth_${state}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
  const authError=(reason,state)=>redirect('/login?error='+reason,state?[clearState(state)]:[]);
  const discord=async(endpoint,authorization)=>discordFetch('https://discord.com/api/v10'+endpoint,{headers:{Authorization:authorization},signal:AbortSignal.timeout(8000)});
  async function currentMembership(profile){
   if(!profile||!/^\d{17,20}$/.test(profile.userId)||!process.env.DISCORD_BOT_TOKEN)return {admin:false,roles:[],unavailable:true};
   try{const r=await discord('/guilds/'+guild+'/members/'+profile.userId,'Bot '+process.env.DISCORD_BOT_TOKEN);if(r.status===404)return {admin:false,roles:[]};if(!r.ok)throw Error();const member=await r.json();if(member.user?.id!==profile.userId||!Array.isArray(member.roles)||member.roles.some(v=>typeof v!=='string'))throw Error();return {admin:member.roles.includes(adminRole),roles:member.roles};}catch{return {admin:false,roles:[],unavailable:true};}
  }
  async function highestRole(ids){
   if(!ids.length||!process.env.DISCORD_BOT_TOKEN)return null;
   try{let roles=JSON.parse(await redis('GET',key('roles'))||'null');if(!roles){const r=await discord('/guilds/'+guild+'/roles','Bot '+process.env.DISCORD_BOT_TOKEN);if(!r.ok)return null;roles=await r.json();if(!Array.isArray(roles))return null;await redis('SET',key('roles'),JSON.stringify(roles),'EX',60);}const r=roles.filter(r=>r.id!==guild&&ids.includes(r.id)).sort((a,b)=>b.position-a.position||(BigInt(a.id)<BigInt(b.id)?-1:1))[0];if(!r)return null;const color=r.colors?.primary_color||r.color||0;return {id:r.id,name:r.name,color:color?'#'+Number(color).toString(16).padStart(6,'0'):'#b8c8bc'};}catch{return null;}
  }
  let authStage='route';
  try{
   if(url.origin!==origin&&request.method==='GET')return redirect(origin+route+url.search);
   if(['POST','PUT','DELETE'].includes(request.method)&&request.headers.get('origin')!==origin)return json(403,{error:'Invalid origin'});
   if(route==='/api/login')return json(403,{error:'Local administrator login is disabled on cloud hosting'});
   const serveSeo=()=>{
    const [contentType,body]=publicSeoPage(route,origin);
    const content=contentType.startsWith('text/html')?withAnalytics(body,'.html'):body;
    return new Response(request.method==='HEAD'?null:content,{headers:{...security,'Content-Type':contentType}});
   };
   const readRequest=request.method==='GET'||request.method==='HEAD';
   if(readRequest&&(route==='/robots.txt'||route==='/sitemap.xml'||route==='/en'))return serveSeo();
   if(readRequest&&(route==='/watch/fivem-cars'||route==='/en/watch/fivem-cars'))return redirect(origin+(route.startsWith('/en')?'/en':'/'));
   // Login artwork is public; all store HTML and product assets remain authenticated.
   if(request.method==='GET'&&(route==='/login'||publicAssets.has(route))){
    const relative=route==='/login'?'login.html':route.slice(1);
    const data=await readFile(path.join(assetRoot,relative));return new Response(withAnalytics(data,path.extname(relative)),{headers:{...security,'Content-Type':mime[path.extname(relative)]||'application/octet-stream',...(route==='/login'?{'X-Robots-Tag':'noindex'}:{})}});
   }
   if(route==='/auth/discord'&&request.method==='GET'){
    const next=url.searchParams.get('next')||'/';
    const safeNext=next.startsWith('/')&&!next.startsWith('//')&&!/[\r\n]/.test(next)?next:'/';
    return redirect('/login?next='+encodeURIComponent(safeNext));
   }
   if(route==='/auth/discord'&&request.method==='POST'){
    if(!ready)return authError('discord');
    const secret=process.env.TURNSTILE_SECRET;
    if(!secret)return authError('turnstile_config');
    let form;try{form=await request.formData();}catch{return authError('turnstile_token');}
    const token=form.get('cf-turnstile-response');
    if(typeof token!=='string'||!token||token.length>2048)return authError('turnstile_token');
    let verdict;
    try{
     const checked=await turnstileFetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(10000)});
     if(!checked.ok)return authError('turnstile_http_'+checked.status);
     verdict=await checked.json();
    }catch{return authError('turnstile_connection');}
    // Siteverify's success result is authoritative. Hostname/action are optional
    // defense-in-depth metadata and must not block a valid one-time token.
    if(verdict?.success!==true){
     const codes=Array.isArray(verdict?.['error-codes'])?verdict['error-codes']:[];
     if(codes.includes('invalid-input-secret')||codes.includes('missing-input-secret'))return authError('turnstile_config');
     if(codes.includes('timeout-or-duplicate'))return authError('turnstile_expired');
     return authError('verification');
    }
    authStage='oauth_state_store';const next=String(form.get('next')||'/');const safeNext=next.startsWith('/')&&!next.startsWith('//')&&!/[\r\n]/.test(next)?next:'/';const state=randomBytes(24).toString('hex');await redis('SET',key('oauth:'+state),safeNext,'EX',600);
    const query=new URLSearchParams({client_id:process.env.DISCORD_CLIENT_ID,redirect_uri:origin+'/auth/callback',response_type:'code',scope:'identify guilds.members.read',state});
    return redirect('https://discord.com/oauth2/authorize?'+query,[`oauth_${state}=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`]);
   }
   if(route==='/auth/callback'&&request.method==='GET'){
    const state=url.searchParams.get('state');if(!state||!/^[a-f0-9]{48}$/.test(state)||cookie('oauth_'+state)!==state)return authError('expired');
    authStage='oauth_state_read';const next=await redis('GETDEL',key('oauth:'+state));if(typeof next!=='string')return authError('expired',state);
    if(url.searchParams.has('error'))return authError('cancelled',state);
    if(url.searchParams.get('iss')&&url.searchParams.get('iss')!=='https://discord.com')return authError('expired',state);
    const code=url.searchParams.get('code');if(!code||!ready)return authError('discord',state);
    authStage='discord_token_exchange';const tokenResponse=await discordFetch('https://discord.com/api/oauth2/token',{method:'POST',body:new URLSearchParams({client_id:process.env.DISCORD_CLIENT_ID,client_secret:process.env.DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code,redirect_uri:origin+'/auth/callback'}),signal:AbortSignal.timeout(8000)});
    if(!tokenResponse.ok)return authError('discord_http_'+tokenResponse.status,state);const token=await tokenResponse.json();
    authStage='discord_user_lookup';const userResponse=await discord('/users/@me','Bearer '+token.access_token);if(!userResponse.ok)return authError('discord_user_http_'+userResponse.status,state);const user=await userResponse.json();if(!/^\d{17,20}$/.test(user.id))return authError('discord',state);
    const avatar=user.avatar?`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith('a_')?'gif':'png'}?size=128`:`https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id)>>22n)%6n)}.png`;
    authStage='session_store';const sid=randomBytes(32).toString('hex');await redis('SET',key('session:'+sid),JSON.stringify({userId:user.id,name:user.global_name||user.username,avatar}),'EX',28800);
    return redirect(next||'/',[clearState(state),`sid=${sid}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`]);
   }
   const sid=cookie('sid');const profile=/^[a-f0-9]{64}$/.test(sid)?JSON.parse(await redis('GET',key('session:'+sid))||'null'):null;
   if(route==='/api/me'){
    const membership=profile?await currentMembership(profile):{admin:false,roles:[]};return json(200,{user:profile?.name||null,avatar:profile?.avatar||null,admin:membership.admin,role:profile?await highestRole(membership.roles):null,local:false,discord:ready});
   }
   // Public storefront browsing is available without a Discord session.
   // Purchases, generated download links, uploads and admin APIs remain protected.
   const publicReadApi=readRequest&&['/api/status','/api/catalog','/api/members'].includes(route);
   const protectedDownload=route.startsWith('/download/');
   if(!profile&&route.startsWith('/api/')&&!publicReadApi)return json(401,{error:'Sign in required'});
   if(!profile&&protectedDownload&&readRequest)return redirect('/login?next='+encodeURIComponent(route+url.search));
   if(route==='/api/logout'&&request.method==='POST'){await redis('DEL',key('session:'+sid));return new Response(JSON.stringify({ok:true}),{headers:{...security,'Content-Type':'application/json','Set-Cookie':'sid=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'}});}
   if(route==='/api/status'&&request.method==='GET')return json(200,{statuses:JSON.parse(await redis('GET',key('statuses'))||'null')||defaults});
   if(route==='/api/status'&&request.method==='PUT'){
    if(Number(request.headers.get('content-length'))>4096)return json(413,{error:'Request too large'});const text=await request.text();if(text.length>4096)return json(413,{error:'Request too large'});let data;try{data=JSON.parse(text);}catch{return json(400,{error:'Invalid JSON'});}
    if(!Array.isArray(data.statuses)||data.statuses.length!==6||data.statuses.some(v=>!['open','available','delivering','closed','maintenance'].includes(v)))return json(400,{error:'Invalid statuses'});
    const membership=await currentMembership(profile);if(!membership.admin)return json(membership.unavailable?503:403,{error:membership.unavailable?'Unable to verify Discord permissions; no changes saved':'Administrator role required'});
    await redis('SET',key('statuses'),JSON.stringify(data.statuses));return json(200,{ok:true});
   }

   const catalogBase=async()=>{
    const raw=JSON.parse(await readFile(path.join(assetRoot,'product-videos.json'),'utf8'));
    const videos=(raw.products||[]).filter(p=>['maps','cars','scripts','pvp'].includes(p.category)).map(p=>({id:String(p.id),name:p.name,category:p.category,price:Array.isArray(p.price)?Number(p.price[0]):Number(p.price),page:p.category+'.html'}));
    const fixed=[
     {id:'car-ems',name:'باك مركبات الإسعاف',category:'cars',price:5,page:'cars.html'},
     {id:'car-vip',name:'باك سيارات VIP',category:'cars',price:5,page:'cars.html'},
     {id:'car-police',name:'باك مركبات الشرطة',category:'cars',price:5,page:'cars.html'},
     {id:'file-rt',name:'ملفات ريسبكت كاملة',category:'files',price:25,page:'files.html'},
     {id:'file-mt',name:'ملفات MT كاملة',category:'files',price:15,page:'files.html'},
     {id:'file-respect-arena',name:'Respect Arena Files',category:'files',price:15,page:'files.html'}
    ];
    return [...fixed,...videos];
   };
   const isAdmin=async()=>{const m=await currentMembership(profile);return m.admin?true:false;};
   if(route==='/api/catalog'&&request.method==='GET'){
    const [products,stored]=await Promise.all([catalogBase(),redis('GET',key('product-config'))]);
    const config=JSON.parse(stored||'{}');
    return json(200,{products:products.map(p=>({...p,price:Number.isFinite(Number(config[p.id]?.price))?Number(config[p.id].price):p.price,hasDownload:Boolean(config[p.id]?.objectKey)}))});
   }
   if(route==='/api/catalog/manage'&&request.method==='GET'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});
    const [products,stored]=await Promise.all([catalogBase(),redis('GET',key('product-config'))]);
    const config=JSON.parse(stored||'{}');
    return json(200,{products:products.map(p=>({...p,...(config[p.id]||{}),price:Number.isFinite(Number(config[p.id]?.price))?Number(config[p.id].price):p.price,hasDownload:Boolean(config[p.id]?.objectKey),fileName:config[p.id]?.fileName||'',fileSize:config[p.id]?.fileSize||0,maxDownloads:config[p.id]?.maxDownloads||1,expiryDays:config[p.id]?.expiryDays||30}))});
   }

   if(route==='/api/catalog/manage'&&request.method==='PUT'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});let data;try{data=await request.json();}catch{return json(400,{error:'Invalid JSON'});}
    const product=(await catalogBase()).find(p=>p.id===String(data.productId));if(!product)return json(404,{error:'Product not found'});
    const price=Number(data.price),maxDownloads=Number(data.maxDownloads),expiryDays=Number(data.expiryDays);
    if(!Number.isFinite(price)||price<0||price>100000||!Number.isInteger(maxDownloads)||maxDownloads<1||maxDownloads>10000||!Number.isInteger(expiryDays)||expiryDays<1||expiryDays>365)return json(400,{error:'Invalid product settings'});
    const config=JSON.parse(await redis('GET',key('product-config'))||'{}'),old=config[product.id]||{};config[product.id]={...old,price,maxDownloads,expiryDays};await redis('SET',key('product-config'),JSON.stringify(config));return json(200,{ok:true});
   }
   if(route==='/api/storage/multipart/init'&&request.method==='POST'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});let data;try{data=await request.json();}catch{return json(400,{error:'Invalid JSON'});}
    const product=(await catalogBase()).find(p=>p.id===String(data.productId));if(!product)return json(404,{error:'Product not found'});
    const size=Number(data.size),name=String(data.name||'archive.zip').replace(/[\\/\r\n\0]/g,'_').slice(0,160);if(!Number.isSafeInteger(size)||size<1||size>8*1024*1024*1024)return json(400,{error:'Maximum file size is 8 GB'});
    const partSize=100*1024*1024,parts=Math.ceil(size/partSize),objectKey='products/'+Buffer.from(product.id).toString('hex')+'/'+randomBytes(16).toString('hex')+'/'+name;
    const created=await r2Request('POST',objectKey,{uploads:''}),xml=await created.text(),uploadId=xml.match(/<UploadId>([^<]+)<\/UploadId>/)?.[1];if(!uploadId)return json(502,{error:'R2 multipart upload could not start'});
    const pending={productId:product.id,objectKey,uploadId,size,name,partSize,parts};await redis('SET',key('upload:'+uploadId),JSON.stringify(pending),'EX',86400);
    const urls=Array.from({length:parts},(_,i)=>({partNumber:i+1,url:r2Presign('PUT',objectKey,{partNumber:i+1,uploadId},604800)}));return json(200,{uploadId,partSize,parts,urls});
   }
   if(route==='/api/storage/multipart/complete'&&request.method==='POST'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});let data;try{data=await request.json();}catch{return json(400,{error:'Invalid JSON'});}
    const pending=JSON.parse(await redis('GET',key('upload:'+String(data.uploadId)))||'null');if(!pending)return json(410,{error:'Upload session expired'});
    if(!Array.isArray(data.parts)||data.parts.length!==pending.parts)return json(400,{error:'Upload parts incomplete'});const parts=[...data.parts].sort((x,y)=>x.PartNumber-y.PartNumber);
    if(parts.some((p,i)=>p.PartNumber!==i+1||typeof p.ETag!=='string'||p.ETag.length>200||/[<>\\r\\n]/.test(p.ETag)))return json(400,{error:'Invalid uploaded parts'});
    const body='<CompleteMultipartUpload>'+parts.map(p=>'<Part><PartNumber>'+p.PartNumber+'</PartNumber><ETag>'+p.ETag+'</ETag></Part>').join('')+'</CompleteMultipartUpload>';await r2Request('POST',pending.objectKey,{uploadId:pending.uploadId},body);
    const config=JSON.parse(await redis('GET',key('product-config'))||'{}'),old=config[pending.productId]||{};config[pending.productId]={...old,objectKey:pending.objectKey,fileName:pending.name,fileSize:pending.size,uploadedAt:new Date().toISOString()};
    await redis('SET',key('product-config'),JSON.stringify(config));await redis('DEL',key('upload:'+pending.uploadId));return json(200,{ok:true,fileName:pending.name,size:pending.size});
   }
   if(route==='/api/download-logs'&&request.method==='GET'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});
    const productId=url.searchParams.get('productId')||'';
    const rows=await redis('LRANGE',key('download-logs'),0,199);
    const logs=(rows||[]).map(v=>{try{return JSON.parse(v);}catch{return null;}}).filter(v=>v&&(!productId||v.productId===productId));
    return json(200,{logs});
   }
   if(route==='/api/download-links'&&request.method==='POST'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});let data;try{data=await request.json();}catch{return json(400,{error:'Invalid JSON'});}
    const product=(await catalogBase()).find(p=>p.id===String(data.productId));if(!product)return json(404,{error:'Product not found'});
    const config=JSON.parse(await redis('GET',key('product-config'))||'{}'),item=config[product.id];if(!item?.objectKey)return json(400,{error:'Upload the product file first'});
    const limit=Number(data.limit??item.maxDownloads??1),expiryDays=Number(data.expiryDays??item.expiryDays??30);if(!Number.isInteger(limit)||limit<1||limit>10000||!Number.isInteger(expiryDays)||expiryDays<1||expiryDays>365)return json(400,{error:'Invalid link limits'});
    const token=randomBytes(24).toString('hex'),expiresAt=Math.floor(Date.now()/1000)+expiryDays*86400;await redis('SET',key('download:'+token),JSON.stringify({objectKey:item.objectKey,productId:product.id,limit,expiresAt}),'EX',expiryDays*86400);
    return json(200,{url:origin+'/download/'+token,expiresAt:new Date(expiresAt*1000).toISOString(),limit,expiryDays});
   }
   if(route.startsWith('/download/')&&request.method==='GET'){
    const token=route.slice('/download/'.length);
    if(!/^[a-f0-9]{48}$/.test(token))return json(404,{error:'Invalid download link'});
    const record=JSON.parse(await redis('GET',key('download:'+token))||'null');
    if(!record)return json(410,{error:'Download link expired or unavailable'});
    const used=Number(await redis('INCR',key('download-count:'+token)));
    if(used===1)await redis('EXPIRE',key('download-count:'+token),Math.max(60,record.expiresAt-Math.floor(Date.now()/1000)));
    if(used>record.limit)return json(410,{error:'Download limit reached'});
    const catalog=await catalogBase(),product=catalog.find(p=>p.id===record.productId);
    await redis('LPUSH',key('download-logs'),JSON.stringify({user:profile.name,userId:profile.userId,productId:record.productId,productName:product?.name||record.productId,downloadedAt:new Date().toISOString(),token}));
    await redis('LTRIM',key('download-logs'),0,499);
    return redirect(r2Presign('GET',record.objectKey,{},3600));
   }
   if(route==='/api/members'&&request.method==='GET'){
    const cached=await redis('GET',key('member-count'));if(cached)return json(200,JSON.parse(cached));
    const r=await discordFetch('https://discord.com/api/v10/invites/cfw0?with_counts=true',{signal:AbortSignal.timeout(8000)});if(!r.ok)return json(503,{error:'Discord count unavailable'});const d=await r.json();if(d.guild?.id!==guild||!Number.isInteger(d.approximate_member_count)||!Number.isInteger(d.approximate_presence_count))return json(503,{error:'Discord count unavailable'});
    const counts={members:d.approximate_member_count,online:d.approximate_presence_count,updatedAt:new Date().toISOString(),approximate:true,stale:false};await redis('SET',key('member-count'),JSON.stringify(counts),'EX',60);return json(200,counts);
   }
   if(route.startsWith('/api/')||request.method!=='GET')return json(404,{error:'Not found'});
   const relative=route==='/'?'index.html':decodeURIComponent(route).replace(/^\//,'');const file=path.resolve(assetRoot,relative);
   if(!file.startsWith(assetRoot)||relative.includes('..')||relative.includes('\\'))return json(403,{error:'Forbidden'});
   try{const data=await readFile(file);return new Response(withAnalytics(data,path.extname(file)),{headers:{...security,'Content-Type':mime[path.extname(file)]||'application/octet-stream'}});}catch{return json(404,{error:'Not found'});}
  }catch(error){if(route.startsWith('/auth/'))return authError('connection_'+authStage);return json(503,{error:route.startsWith('/api/storage/')?String(error?.message||'Storage service unavailable'):'Service unavailable. Check storage and Discord configuration.'});}
 };
}
