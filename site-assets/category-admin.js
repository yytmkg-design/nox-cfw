(()=>{
 const api=async(url,method='GET',data)=>{const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'تعذر إكمال العملية');return d;};
 const style=document.createElement('style');style.textContent='.nox-card-admin{display:grid;gap:9px;margin-top:12px;padding:12px;border:1px solid var(--line,#444);border-radius:12px;background:rgba(120,150,120,.06)}.nox-card-admin button{cursor:pointer;border:1px solid var(--line,#666);border-radius:8px;padding:9px 12px;background:var(--accent,#b8c8bc);color:#101510;font:inherit}.nox-card-admin .nox-log{background:transparent;color:inherit}.nox-card-admin input{width:100%;min-width:0;padding:9px;border:1px solid var(--line,#555);border-radius:8px;background:transparent;color:inherit;direction:ltr}.nox-card-admin small{opacity:.8}.nox-card-admin ul{margin:0;padding-inline-start:20px;max-height:180px;overflow:auto}.nox-card-admin [hidden]{display:none!important}';document.head.append(style);
 const cards=new Map();let catalog=[];
 const safe=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;};
 async function addCard(card){
  const id=String(card.dataset.productId||'');if(!id||card.querySelector('.nox-card-admin'))return;
  const product=catalog.find(p=>String(p.id)===id);if(!product)return;
  const panel=document.createElement('div');panel.className='nox-card-admin';
  const create=document.createElement('button');create.type='button';create.textContent='إنشاء رابط تحميل للعميل';create.disabled=!product.hasDownload;
  const status=safe('small',product.hasDownload?'الملف مرفوع وجاهز لإنشاء رابط':'لم يتم رفع ملف لهذا المنتج بعد');
  const result=document.createElement('input');result.readOnly=true;result.placeholder='سيظهر رابط العميل هنا';result.hidden=true;
  const copy=document.createElement('button');copy.type='button';copy.textContent='نسخ الرابط';copy.hidden=true;
  const logButton=document.createElement('button');logButton.type='button';logButton.className='nox-log';logButton.textContent='عرض سجل التحميلات';
  const logList=document.createElement('ul');logList.hidden=true;
  create.onclick=async()=>{create.disabled=true;status.textContent='جارٍ إنشاء الرابط…';try{const d=await api('/api/download-links','POST',{productId:id});result.value=d.url;result.hidden=false;copy.hidden=false;status.textContent='تم إنشاء الرابط — '+d.limit+' تحميلات، صالح '+d.expiryDays+' يوم';}catch(e){status.textContent=e.message;}finally{create.disabled=false;}};
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(result.value);status.textContent='تم نسخ الرابط';}catch{result.select();status.textContent='انسخ الرابط من الحقل';}};
  logButton.onclick=async()=>{logButton.disabled=true;try{const d=await api('/api/download-logs?productId='+encodeURIComponent(id));logList.replaceChildren();if(!d.logs.length)logList.append(safe('li','لا توجد تحميلات مسجلة لهذا المنتج.'));for(const item of d.logs){const when=new Date(item.downloadedAt).toLocaleString('ar');logList.append(safe('li',item.user+' — '+when));}logList.hidden=!logList.hidden;logButton.textContent=logList.hidden?'عرض سجل التحميلات':'إخفاء سجل التحميلات';}catch(e){status.textContent=e.message;}finally{logButton.disabled=false;}};
  panel.append(create,status,result,copy,logButton,logList);const body=card.querySelector('.file-product-body');if(body)body.append(panel);else card.append(panel);cards.set(id,card);
 }
 async function init(){try{if(!window.noxAccountState?.admin)return;const data=await api('/api/catalog/manage');catalog=data.products||[];document.querySelectorAll('[data-product-id]').forEach(addCard);const root=document.querySelector('[data-product-category]')||document.querySelector('main');if(root)new MutationObserver(()=>root.querySelectorAll('[data-product-id]').forEach(addCard)).observe(root,{childList:true,subtree:true});}catch{}}
 document.addEventListener('nox:account-ready',init);if(window.noxAccountState)init();
})();