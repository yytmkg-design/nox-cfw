import {readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {publicSeoPage} from './seo.mjs';
const assetRoot=fileURLToPath(new URL('../site-assets/',import.meta.url));
const guild='1541287033337675826',adminRole='1541289675862573206';
const defaults=['open','available','available','delivering','available','open'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.json':'application/json; charset=utf-8'};
const publicAssets=new Set(['/style.css','/login.js','/assets/logo.webp','/assets/banner.webp','/assets/nox-atmosphere.svg','/assets/cairo.ttf']);
const security={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' https://cdn.discordapp.com; media-src 'self' https://github.com https://*.githubusercontent.com https://*.amazonaws.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"};
const withAnalytics=(data,extension)=>extension==='.html'?data.toString('utf8').replace('</head>','<script defer src="/_vercel/insights/script.js"></script></head>'):data;
export function createApp({redis,discordFetch=(...args)=>fetch(...args)}){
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
    if(!ready)return authError('discord');
    const state=randomBytes(24).toString('hex');await redis('SET',key('oauth:'+state),'1','EX',600);
    const query=new URLSearchParams({client_id:process.env.DISCORD_CLIENT_ID,redirect_uri:origin+'/auth/callback',response_type:'code',scope:'identify guilds.members.read',state});
    return redirect('https://discord.com/oauth2/authorize?'+query,[`oauth_${state}=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`]);
   }
   if(route==='/auth/callback'&&request.method==='GET'){
    const state=url.searchParams.get('state');if(!state||!/^[a-f0-9]{48}$/.test(state)||cookie('oauth_'+state)!==state)return authError('expired');
    if(await redis('GETDEL',key('oauth:'+state))!=='1')return authError('expired',state);
    if(url.searchParams.has('error'))return authError('cancelled',state);
    if(url.searchParams.get('iss')&&url.searchParams.get('iss')!=='https://discord.com')return authError('expired',state);
    const code=url.searchParams.get('code');if(!code||!ready)return authError('discord',state);
    const tokenResponse=await discordFetch('https://discord.com/api/oauth2/token',{method:'POST',body:new URLSearchParams({client_id:process.env.DISCORD_CLIENT_ID,client_secret:process.env.DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code,redirect_uri:origin+'/auth/callback'}),signal:AbortSignal.timeout(8000)});
    if(!tokenResponse.ok)return authError('discord',state);const token=await tokenResponse.json();
    const userResponse=await discord('/users/@me','Bearer '+token.access_token);if(!userResponse.ok)return authError('discord',state);const user=await userResponse.json();if(!/^\d{17,20}$/.test(user.id))return authError('discord',state);
    const avatar=user.avatar?`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith('a_')?'gif':'png'}?size=128`:`https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id)>>22n)%6n)}.png`;
    const sid=randomBytes(32).toString('hex');await redis('SET',key('session:'+sid),JSON.stringify({userId:user.id,name:user.global_name||user.username,avatar}),'EX',28800);
    return redirect('/',[clearState(state),`sid=${sid}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`]);
   }
   const sid=cookie('sid');const profile=/^[a-f0-9]{64}$/.test(sid)?JSON.parse(await redis('GET',key('session:'+sid))||'null'):null;
   if(route==='/api/me'){
    const membership=profile?await currentMembership(profile):{admin:false,roles:[]};return json(200,{user:profile?.name||null,avatar:profile?.avatar||null,admin:membership.admin,role:profile?await highestRole(membership.roles):null,local:false,discord:ready});
   }
   if(route.startsWith('/download/')&&request.method==='GET'){
    const token=route.slice('/download/'.length);
    if(!/^[a-f0-9]{48}$/.test(token))return json(404,{error:'Invalid download link'});
    const record=JSON.parse(await redis('GET',key('download:'+token))||'null');
    if(!record)return json(410,{error:'Download link expired or unavailable'});
    const used=Number(await redis('INCR',key('download-count:'+token)));
    if(used===1)await redis('EXPIRE',key('download-count:'+token),2592000);
    if(used>record.limit)return json(410,{error:'Download limit reached'});
    return redirect(record.url);
   }
   if(!profile&&route==='/'&&readRequest)return serveSeo();
   if(!profile)return route.startsWith('/api/')?json(401,{error:'Sign in required'}):redirect('/login');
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
    const videos=(raw.products||[]).filter(p=>['maps','cars'].includes(p.category)).map(p=>({id:String(p.id),name:p.name,category:p.category,price:Array.isArray(p.price)?Number(p.price[0]):Number(p.price),page:p.category+'.html'}));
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
    return json(200,{products:products.map(p=>({...p,price:Number.isFinite(Number(config[p.id]?.price))?Number(config[p.id].price):p.price,hasDownload:Boolean(config[p.id]?.downloadUrl)}))});
   }
   if(route==='/api/catalog/manage'&&request.method==='GET'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});
    const [products,stored]=await Promise.all([catalogBase(),redis('GET',key('product-config'))]);
    const config=JSON.parse(stored||'{}');
    return json(200,{products:products.map(p=>({...p,...(config[p.id]||{}),price:Number.isFinite(Number(config[p.id]?.price))?Number(config[p.id].price):p.price}))});
   }
   if(route==='/api/catalog/manage'&&request.method==='PUT'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});
    const raw=await request.text();if(raw.length>12000)return json(413,{error:'Request too large'});
    let data;try{data=JSON.parse(raw);}catch{return json(400,{error:'Invalid JSON'});}
    const products=await catalogBase(),product=products.find(p=>p.id===String(data.productId));
    if(!product)return json(404,{error:'Product not found'});
    const price=Number(data.price),maxDownloads=Number(data.maxDownloads);
    if(!Number.isFinite(price)||price<0||price>100000||!Number.isInteger(maxDownloads)||maxDownloads<1||maxDownloads>10000)return json(400,{error:'Invalid price or download limit'});
    const downloadUrl=String(data.downloadUrl||'').trim();
    if(downloadUrl){let parsed;try{parsed=new URL(downloadUrl);}catch{return json(400,{error:'Invalid download URL'});}if(parsed.protocol!=='https:')return json(400,{error:'Download URL must use HTTPS'});}
    const config=JSON.parse(await redis('GET',key('product-config'))||'{}');
    config[product.id]={price,downloadUrl,maxDownloads};
    await redis('SET',key('product-config'),JSON.stringify(config));
    return json(200,{ok:true,product:{...product,price,hasDownload:Boolean(downloadUrl)}});
   }
   if(route==='/api/download-links'&&request.method==='POST'){
    if(!await isAdmin())return json(403,{error:'Administrator role required'});
    const raw=await request.text();if(raw.length>4096)return json(413,{error:'Request too large'});
    let data;try{data=JSON.parse(raw);}catch{return json(400,{error:'Invalid JSON'});}
    const products=await catalogBase(),product=products.find(p=>p.id===String(data.productId));
    if(!product)return json(404,{error:'Product not found'});
    const config=JSON.parse(await redis('GET',key('product-config'))||'{}'),item=config[product.id];
    if(!item?.downloadUrl)return json(400,{error:'Set a download URL for this product first'});
    const token=randomBytes(24).toString('hex'),record={url:item.downloadUrl,limit:item.maxDownloads,productId:product.id};
    await redis('SET',key('download:'+token),JSON.stringify(record),'EX',2592000);
    return json(200,{url:origin+'/download/'+token,expiresInDays:30,limit:item.maxDownloads});
   }
   if(route.startsWith('/download/')&&request.method==='GET'){
    const token=route.slice('/download/'.length);
    if(!/^[a-f0-9]{48}$/.test(token))return json(404,{error:'Invalid download link'});
    const record=JSON.parse(await redis('GET',key('download:'+token))||'null');
    if(!record)return json(410,{error:'Download link expired or unavailable'});
    const used=Number(await redis('INCR',key('download-count:'+token)));
    if(used===1)await redis('EXPIRE',key('download-count:'+token),2592000);
    if(used>record.limit)return json(410,{error:'Download limit reached'});
    return redirect(record.url);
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
  }catch{return route.startsWith('/auth/')?authError('connection'):json(503,{error:'Service unavailable. Check storage and Discord configuration.'});}
 };
}
