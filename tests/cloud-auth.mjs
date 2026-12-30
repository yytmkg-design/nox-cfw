import assert from 'node:assert/strict';
import {createApp} from '../lib/app.mjs';
const memory=new Map();let now=0;
const redis=async(command,key,value,...args)=>{
 if(memory.get(key)?.expires<=now)memory.delete(key);
 if(command==='GET')return memory.get(key)?.value??null;
 if(command==='GETDEL'){const result=memory.get(key)?.value??null;memory.delete(key);return result;}
 if(command==='DEL'){memory.delete(key);return 1;}
 if(command==='SET'){const index=args.indexOf('EX');memory.set(key,{value,expires:index>=0?now+Number(args[index+1])*1000:Infinity});return 'OK';}
 throw Error('Unknown command');
};
Object.assign(process.env,{PUBLIC_URL:'https://nox.example',DISCORD_CLIENT_ID:'test',DISCORD_CLIENT_SECRET:'test',DISCORD_BOT_TOKEN:'test',TURNSTILE_SECRET:'turnstile-test',REDIS_PREFIX:'test:'});
const id='123456789012345678',role='1541289675862573206';let mode='admin';
const answer=(status,data)=>({ok:status>=200&&status<300,status,json:async()=>data});
const discordFetch=async url=>{
 if(url.endsWith('/token'))return answer(200,{access_token:'test'});
 if(url.endsWith('/users/@me'))return answer(200,{id,username:'Test',avatar:null});
 if(url.endsWith('/members/'+id)){
  if(mode==='outage')throw Error('Timeout');
  if(mode==='left')return answer(404,{});
  return answer(200,{user:{id},roles:mode==='admin'?[role]:[]});
 }
 if(url.endsWith('/roles'))return answer(200,[{id:role,name:'Co Owner',position:5,color:65280}]);
 throw Error('Unexpected Discord request');
};
const turnstileFetch=async(url,options)=>({ok:true,json:async()=>({success:options.body.get('response')==='valid-token',action:'login',hostname:'www.noxcfw.xyz'})});
const app1=createApp({redis,discordFetch,turnstileFetch}),app2=createApp({redis,discordFetch,turnstileFetch});
const req=(url,method='GET',cookie='',body)=>new Request('https://nox.example'+url,{method,headers:{origin:'https://nox.example',cookie,...(body&&method==='POST'?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
const formReq=(url,values)=>new Request('https://nox.example'+url,{method:'POST',headers:{origin:'https://nox.example','content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(values)});
const publicHome=await app1(req('/'));
assert.equal(publicHome.status,200);
const landing=await publicHome.text();
assert.match(landing,/<meta name="google-site-verification"/);
assert.match(landing,/<link rel="canonical" href="https:\/\/nox\.example\/">/);
const schema=JSON.parse(landing.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
assert.deepEqual(schema['@graph'].map(node=>[node['@type'],node.alternateName]),[['WebSite','NOX'],['Organization','NOX']]);
const sitemap=await app1(req('/sitemap.xml'));
assert.equal(sitemap.headers.get('content-type'),'application/xml; charset=utf-8');
const sitemapXml=await sitemap.text();
assert.deepEqual([...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1]),['https://nox.example/','https://nox.example/watch/fivem-cars']);
assert.match(sitemapXml,/<image:loc>https:\/\/nox\.example\/assets\/logo\.webp<\/image:loc>/);
const watch=await app1(req('/watch/fivem-cars'));
assert.equal(watch.status,200);
const watchHtml=await watch.text();
const watchSchema=JSON.parse(watchHtml.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
assert.equal(watchSchema['@graph'].find(node=>node['@type']==='VideoObject').embedUrl,'https://www.youtube-nocookie.com/embed/BXpTL0Kh7-U');
assert.match(await (await app1(req('/robots.txt'))).text(),/Sitemap: https:\/\/nox\.example\/sitemap\.xml/);
const login=await app1(req('/login'));
assert.equal(login.status,200);
assert.equal(login.headers.get('x-robots-tag'),'noindex');
assert.equal((await app1(req('/cars.html'))).headers.get('location'),'/login');
assert.equal((await app1(req('/api/status'))).status,401);
assert.equal((await app1(req('/assets/nox-atmosphere.svg'))).status,200);
assert.equal((await app1(req('/site-assets/index.html'))).headers.get('location'),'/login');
const bypass=await app1(req('/auth/discord'));assert.equal(bypass.headers.get('location'),'/login?next=%2F');
const rejected=await app1(formReq('/auth/discord',{'cf-turnstile-response':'bad-token'}));assert.equal(rejected.headers.get('location'),'/login?error=verification');
const start=await app1(formReq('/auth/discord',{'cf-turnstile-response':'valid-token',next:'/'}));const state=new URL(start.headers.get('location')).searchParams.get('state');const oauth=start.headers.get('set-cookie').split(';')[0];
const callback='/auth/callback?code=test&state='+state;
const finish=await app2(req(callback,'GET',oauth));assert.equal(finish.headers.get('location'),'/');
const cookies=finish.headers.getSetCookie();const session=cookies.find(c=>c.startsWith('sid=')).split(';')[0];
assert.equal((await app1(req(callback,'GET',oauth))).headers.get('location'),'/login?error=expired');
assert.equal((await app1(req('/'))).status,200);
const memberHome=await app1(req('/','GET',session));
assert.equal(memberHome.status,200);
assert.match(await memberHome.text(),/id="featuredProducts"/);
const me=await (await app1(req('/api/me','GET',session))).json();assert.equal(me.admin,true);assert.equal(me.role.name,'Co Owner');
const data={statuses:['closed','available','available','delivering','available','open']};
assert.equal((await app2(req('/api/status','PUT',session,data))).status,200);
assert.deepEqual((await (await app1(req('/api/status','GET',session))).json()).statuses,data.statuses);
mode='removed';assert.equal((await app1(req('/api/status','PUT',session,data))).status,403);
mode='left';assert.equal((await app2(req('/api/status','PUT',session,data))).status,403);
mode='outage';assert.equal((await app1(req('/api/status','PUT',session,data))).status,503);
assert.equal((await app1(req('/api/login','POST','',{password:'anything'}))).status,403);
assert.equal((await app1(new Request('https://nox.example/api/status',{method:'PUT',headers:{origin:'https://attacker.example',cookie:session},body:JSON.stringify(data)}))).status,403);
assert.equal((await app2(req('/api/logout','POST',session))).status,200);
assert.equal((await app1(req('/api/status','GET',session))).status,401);
const broken=createApp({redis:async()=>{throw Error('Storage unavailable');},discordFetch});assert.equal((await broken(req('/api/status','PUT',session,data))).status,503);
console.log('PASS: cross-instance login, shared statuses, one-use OAuth state, live roles, revoked membership, outages, disabled local login, CSRF and shared logout.');
