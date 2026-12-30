(()=> {
 const $=s=>document.querySelector(s);
 const words={ar:{title:'إدارة المنتجات والتخزين والتحميل',search:'ابحث بالاسم أو رقم المنتج',choose:'اختر المنتج',price:'السعر بالدولار',limit:'عدد مرات التحميل',expiry:'مدة صلاحية الرابط (أيام)',save:'حفظ الإعدادات',file:'ارفع الملف الكامل (حتى 8GB)',upload:'رفع وحفظ الملف',link:'إنشاء رابط للعميل',copy:'نسخ الرابط',saved:'تم حفظ الإعدادات',uploaded:'تم حفظ الملف في التخزين',created:'تم إنشاء رابط التحميل',error:'تعذّر إتمام العملية',missing:'لا يمكن إنشاء الرابط: ارفع ملف هذا المنتج أولاً.',ready:'الملف مرفوع وجاهز لإنشاء رابط التحميل',uploading:'يتم رفع الملف الآن… لا تغلق النافذة ولا تغيّر المنتج',uploadFailed:'فشل رفع الملف',selectFile:'اختر ملفاً كاملاً لهذا المنتج'},en:{title:'Product storage & downloads',search:'Search by name or product ID',choose:'Choose a product',price:'Price (USD)',limit:'Download limit',expiry:'Link expiry (days)',save:'Save settings',file:'Upload full file (up to 8GB)',upload:'Upload and store file',link:'Create customer link',copy:'Copy link',saved:'Settings saved',uploaded:'File stored successfully',created:'Download link created',error:'Unable to complete'}};
 let products=[],selected=null;
 const lang=()=>$('#language')?.value==='en'?'en':'ar',w=()=>words[lang()];
 async function api(url,method='GET',data){const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});let d;try{d=await r.json();}catch{d={};}if(!r.ok)throw Error((d.error||('HTTP '+r.status))+' ['+r.status+']');return d;}
 function status(v){const el=$('#catalogFeedback');if(el)el.textContent=v;}
 async function loadCatalog(){try{const d=await api('/api/catalog');products=d.products||[];applyPrices();}catch{}}
 function applyPrices(){for(const p of products)document.querySelectorAll('[data-product-id="'+CSS.escape(String(p.id))+'"]').forEach(card=>{const price=card.querySelector('.file-price b');if(price)price.textContent='$'+p.price;});}
 async function loadManager(){
  try{const d=await api('/api/catalog/manage');products=d.products||[];applyPrices();let panel=$('#catalogManager');
   if(!panel){panel=document.createElement('section');panel.id='catalogManager';panel.className='catalog-manager';panel.innerHTML='<hr><h3></h3><label class="field"><span class="catalog-search-label"></span><input id="catalogSearch" type="search"></label><label class="field"><span class="catalog-select-label"></span><select id="catalogProduct"></select></label><label class="field"><span class="catalog-price-label"></span><input id="catalogPrice" type="number" min="0" max="100000" step="0.01"></label><label class="field"><span class="catalog-limit-label"></span><input id="catalogLimit" type="number" min="1" max="10000" step="1" value="1"></label><label class="field"><span class="catalog-expiry-label"></span><input id="catalogExpiry" type="number" min="1" max="365" step="1" value="30"></label><button type="button" class="primary" id="catalogSave"></button><hr><label class="field"><span class="catalog-file-label"></span><input id="catalogFile" type="file"></label><button type="button" class="primary" id="catalogUpload"></button><div id="catalogUploadStatus" hidden style="margin:12px 0;padding:12px;border:1px solid var(--line,#555);border-radius:10px"><div style="display:flex;align-items:center;gap:9px;margin-bottom:8px"><span id="catalogUploadSpinner" aria-hidden="true" style="width:15px;height:15px;border:2px solid currentColor;border-left-color:transparent;border-radius:50%;display:inline-block;animation:noxUploadSpin .7s linear infinite"></span><strong id="catalogProgressText">0%</strong><span id="catalogUploadLabel">جارٍ رفع الملف…</span></div><progress id="catalogProgress" max="100" value="0" style="width:100%"></progress></div><style>@keyframes noxUploadSpin{to{transform:rotate(360deg)}}#catalogProgressText{font-variant-numeric:tabular-nums;min-width:42px}</style><p id="catalogFileInfo"></p><hr><div class="actions"><button type="button" class="primary" id="catalogLink"></button><button type="button" class="secondary" id="catalogCopy"></button></div><label class="field"><span>Download URL</span><input id="catalogGenerated" readonly></label><p id="catalogFeedback" role="status"></p>';
    $('#editView').append(panel);
    $('#catalogProduct').onchange=selectProduct;$('#catalogSearch').oninput=renderOptions;
    $('#catalogSave').onclick=saveProduct;$('#catalogUpload').onclick=uploadFile;$('#catalogLink').onclick=makeLink;
    $('#catalogCopy').onclick=()=>{const v=$('#catalogGenerated').value;if(!v)return;const copy=navigator.clipboard?.writeText(v);if(copy)copy.then(()=>status('Copied')).catch(()=>status('تعذّر النسخ؛ انسخ الرابط من الحقل يدوياً'));};
   }
   const t=w();panel.querySelector('h3').textContent=t.title;panel.querySelector('.catalog-search-label').textContent=t.search;panel.querySelector('.catalog-select-label').textContent=t.choose;panel.querySelector('.catalog-price-label').textContent=t.price;panel.querySelector('.catalog-limit-label').textContent=t.limit;panel.querySelector('.catalog-expiry-label').textContent=t.expiry;panel.querySelector('.catalog-file-label').textContent=t.file;$('#catalogSave').textContent=t.save;$('#catalogUpload').textContent=t.upload;$('#catalogLink').textContent=t.link;$('#catalogCopy').textContent=t.copy;
   renderOptions();if(!selected&&products.length){selected=products[0].id;$('#catalogProduct').value=selected;selectProduct();}
  }catch(e){status(w().error+': '+e.message);}
 }
 function renderOptions(){const q=($('#catalogSearch')?.value||'').toLowerCase(),sel=$('#catalogProduct');if(!sel)return;const match=products.filter(p=>(p.name+' '+p.id+' '+p.category).toLowerCase().includes(q));sel.replaceChildren();for(const p of match)sel.add(new Option(p.name+' (#'+p.id+')',p.id));if(match.length){sel.value=match.some(p=>p.id===selected)?selected:match[0].id;selected=sel.value;selectProduct();}}
 function selectProduct(){const p=products.find(x=>x.id===String($('#catalogProduct')?.value));if(!p)return;selected=p.id;$('#catalogPrice').value=p.price??0;$('#catalogLimit').value=p.maxDownloads||1;$('#catalogExpiry').value=p.expiryDays||30;$('#catalogGenerated').value='';const ready=Boolean(p.hasDownload&&p.fileName);$('#catalogFileInfo').textContent=ready?'✓ '+p.fileName+' — '+(p.fileSize/1073741824).toFixed(2)+' GB'+(p.uploadedAt?' — '+new Date(p.uploadedAt).toLocaleString():''):'⚠ لم يتم رفع ملف لهذا المنتج بعد. اختر الملف واضغط «رفع وحفظ الملف» أولاً.';$('#catalogFileInfo').dataset.ready=String(ready);$('#catalogLink').disabled=!ready;$('#catalogLink').title=ready?w().link:w().missing;$('#catalogCopy').disabled=true;status('');}
 async function saveProduct(){try{await api('/api/catalog/manage','PUT',{productId:selected,price:$('#catalogPrice').value,maxDownloads:$('#catalogLimit').value,expiryDays:$('#catalogExpiry').value});status(w().saved);await loadManager();}catch(e){status(w().error+': '+e.message);}}
 async function uploadFile(){
  const file=$('#catalogFile').files?.[0],productId=selected;
  if(!productId){status('اختر المنتج أولاً');return;}
  if(!file){status(w().selectFile);$('#catalogFile').focus();return;}
  if(file.size>8*1024*1024*1024){status('الحد الأعلى 8GB');return;}
  const button=$('#catalogUpload'),progress=$('#catalogProgress'),progressText=$('#catalogProgressText'),uploadStatus=$('#catalogUploadStatus'),uploadLabel=$('#catalogUploadLabel');
  const lock=[$('#catalogProduct'),$('#catalogSearch'),$('#catalogFile')];
  button.disabled=true;lock.forEach(el=>{if(el)el.disabled=true;});
  uploadStatus.hidden=false;$('#catalogUploadSpinner').style.display='inline-block';progress.value=0;progressText.textContent='0%';uploadLabel.textContent='جارٍ تجهيز الرفع…';
  let stage='تهيئة الرفع';
  try{
   const init=await api('/api/storage/multipart/init','POST',{productId,name:file.name,size:file.size});
   if(!init.uploadId)throw Error('خادم التخزين لم يُرجع معرّف جلسة الرفع');
   let parts=[];
   if(init.mode==='single'){
    if(!init.url)throw Error('خادم التخزين لم يُرجع رابط رفع الملف');
    stage='رفع الملف إلى التخزين';uploadLabel.textContent='جارٍ رفع الملف…';
    await new Promise((resolve,reject)=>{
     const xhr=new XMLHttpRequest();xhr.open('PUT',init.url,true);
     xhr.upload.onprogress=event=>{if(!event.lengthComputable)return;const percent=Math.min(99,Math.floor(event.loaded/file.size*100));progress.value=percent;progressText.textContent=percent+'%';};
     xhr.onload=()=>{if(xhr.status<200||xhr.status>=300)return reject(Error('R2 HTTP '+xhr.status));resolve();};
     xhr.onerror=()=>reject(Error('تعذر الاتصال بـ Cloudflare R2؛ تحقق من CORS واسم النطاق المسموح'));
     xhr.ontimeout=()=>reject(Error('انتهت مهلة رفع الملف'));
     xhr.timeout=600000;xhr.send(file);
    });
   }else{
    if(!Array.isArray(init.urls)||!init.urls.length||!init.partSize)throw Error('خادم التخزين أعاد بيانات رفع غير مكتملة');
    stage='رفع أجزاء الملف';uploadLabel.textContent='جارٍ رفع الملف…';
    parts=new Array(init.urls.length);let next=0,done=0;
    async function worker(){
     while(true){
      const i=next++;if(i>=init.urls.length)return;
      const part=init.urls[i],chunk=file.slice((part.partNumber-1)*init.partSize,Math.min(file.size,part.partNumber*init.partSize));
      let etag,partLoaded=0;
      for(let attempt=1;attempt<=4;attempt++){
       try{
        partLoaded=0;
        etag=await new Promise((resolve,reject)=>{
         const xhr=new XMLHttpRequest();xhr.open('PUT',part.url,true);
         xhr.upload.onprogress=event=>{if(!event.lengthComputable)return;const loaded=Math.min(chunk.size,event.loaded);done+=loaded-partLoaded;partLoaded=loaded;const percent=Math.min(99,Math.floor(done/file.size*100));progress.value=percent;progressText.textContent=percent+'%';};
         xhr.onload=()=>{if(xhr.status<200||xhr.status>=300)return reject(Error('R2 HTTP '+xhr.status));const value=xhr.getResponseHeader('ETag');if(!value)return reject(Error('لم يصل ETag من Cloudflare R2؛ تحقق من CORS وExpose-Headers: ETag'));resolve(value);};
         xhr.onerror=()=>reject(Error('انقطع الاتصال أثناء رفع الجزء '+part.partNumber));
         xhr.ontimeout=()=>reject(Error('انتهت مهلة رفع الجزء '+part.partNumber));
         xhr.timeout=180000;xhr.send(chunk);
        });break;
       }catch(error){done-=partLoaded;partLoaded=0;const percent=Math.min(99,Math.floor(done/file.size*100));progress.value=percent;progressText.textContent=percent+'%';if(attempt===4)throw Error('الجزء '+part.partNumber+' لم يرفع بعد 4 محاولات: '+(error?.message||'network error'));await new Promise(resolve=>setTimeout(resolve,1000*attempt));}
      }
      parts[i]={PartNumber:part.partNumber,ETag:etag};
     }
    }
    await Promise.all(Array.from({length:Math.min(3,init.urls.length)},worker));
   }
   stage='اعتماد الملف في التخزين';uploadLabel.textContent='جارٍ حفظ الملف وربطه بالمنتج…';
   const completed=await api('/api/storage/multipart/complete','POST',{uploadId:init.uploadId,parts});
   if(!completed.ok)throw Error('لم يؤكد الخادم حفظ الملف');
   progress.value=100;progressText.textContent='100%';uploadLabel.textContent='اكتمل الرفع والحفظ';
   const product=products.find(p=>p.id===productId);
   if(product){product.hasDownload=true;product.fileName=completed.fileName||file.name;product.fileSize=completed.size||file.size;product.uploadedAt=new Date().toISOString();}
   $('#catalogFile').value='';status(w().uploaded+' — '+(completed.fileName||file.name));
   await loadManager();
   const select=$('#catalogProduct');if(select){select.value=productId;selected=productId;selectProduct();}
  }catch(error){
   uploadLabel.textContent=w().uploadFailed+' — '+stage;
   status(w().uploadFailed+': '+(error?.message||'خطأ غير معروف')+' (المرحلة: '+stage+')');
  }finally{
   button.disabled=false;lock.forEach(el=>{if(el)el.disabled=false;});
   $('#catalogUploadSpinner').style.display='none';
  }
 }
 async function makeLink(){const p=products.find(x=>x.id===selected);if(!p?.hasDownload||!p?.fileName){status(w().missing);$('#catalogFile').focus();return;}const button=$('#catalogLink');button.disabled=true;try{const d=await api('/api/download-links','POST',{productId:selected,limit:$('#catalogLimit').value,expiryDays:$('#catalogExpiry').value});$('#catalogGenerated').value=d.url;$('#catalogCopy').disabled=false;status(w().created+' — '+d.limit+' downloads / '+d.expiryDays+' days');}catch(e){status(w().error+': '+e.message);}finally{button.disabled=false;}}
 async function open(){await new Promise(r=>setTimeout(r,250));if($('#adminDialog')?.open&&!$('#editView')?.hidden)loadManager();}
 document.querySelector('#adminButton')?.addEventListener('click',open);document.querySelector('#footerAdmin')?.addEventListener('click',open);
 const dialog=$('#adminDialog');if(dialog)new MutationObserver(()=>{if(dialog.open&&!$('#editView')?.hidden)loadManager();}).observe(dialog,{attributes:true,attributeFilter:['open']});
 // Catalog data is fetched only when an administrator opens the manager.
})();