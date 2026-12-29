(()=> {
 const $=s=>document.querySelector(s);
 const words={ar:{title:'إدارة المنتجات والتخزين والتحميل',search:'ابحث بالاسم أو رقم المنتج',choose:'اختر المنتج',price:'السعر بالدولار',limit:'عدد مرات التحميل',expiry:'مدة صلاحية الرابط (أيام)',save:'حفظ الإعدادات',file:'ارفع الملف الكامل (حتى 8GB)',upload:'رفع وحفظ الملف',link:'إنشاء رابط للعميل',copy:'نسخ الرابط',saved:'تم حفظ الإعدادات',uploaded:'تم حفظ الملف في التخزين',created:'تم إنشاء رابط التحميل',error:'تعذّر إتمام العملية'},en:{title:'Product storage & downloads',search:'Search by name or product ID',choose:'Choose a product',price:'Price (USD)',limit:'Download limit',expiry:'Link expiry (days)',save:'Save settings',file:'Upload full file (up to 8GB)',upload:'Upload and store file',link:'Create customer link',copy:'Copy link',saved:'Settings saved',uploaded:'File stored successfully',created:'Download link created',error:'Unable to complete'}};
 let products=[],selected=null;
 const lang=()=>$('#language')?.value==='en'?'en':'ar',w=()=>words[lang()];
 async function api(url,method='GET',data){const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d;}
 function status(v){const el=$('#catalogFeedback');if(el)el.textContent=v;}
 async function loadCatalog(){try{const d=await api('/api/catalog');products=d.products||[];applyPrices();}catch{}}
 function applyPrices(){for(const p of products)document.querySelectorAll('[data-product-id="'+CSS.escape(String(p.id))+'"]').forEach(card=>{const price=card.querySelector('.file-price b');if(price)price.textContent='$'+p.price;});}
 async function loadManager(){
  try{const d=await api('/api/catalog/manage');products=d.products||[];applyPrices();let panel=$('#catalogManager');
   if(!panel){panel=document.createElement('section');panel.id='catalogManager';panel.className='catalog-manager';panel.innerHTML='<hr><h3></h3><label class="field"><span class="catalog-search-label"></span><input id="catalogSearch" type="search"></label><label class="field"><span class="catalog-select-label"></span><select id="catalogProduct"></select></label><label class="field"><span class="catalog-price-label"></span><input id="catalogPrice" type="number" min="0" max="100000" step="0.01"></label><label class="field"><span class="catalog-limit-label"></span><input id="catalogLimit" type="number" min="1" max="10000" step="1" value="1"></label><label class="field"><span class="catalog-expiry-label"></span><input id="catalogExpiry" type="number" min="1" max="365" step="1" value="30"></label><button type="button" class="primary" id="catalogSave"></button><hr><label class="field"><span class="catalog-file-label"></span><input id="catalogFile" type="file"></label><button type="button" class="primary" id="catalogUpload"></button><progress id="catalogProgress" max="100" value="0" hidden></progress><p id="catalogFileInfo"></p><hr><div class="actions"><button type="button" class="primary" id="catalogLink"></button><button type="button" class="secondary" id="catalogCopy"></button></div><label class="field"><span>Download URL</span><input id="catalogGenerated" readonly></label><p id="catalogFeedback" role="status"></p>';
    $('#editView').append(panel);
    $('#catalogProduct').onchange=selectProduct;$('#catalogSearch').oninput=renderOptions;
    $('#catalogSave').onclick=saveProduct;$('#catalogUpload').onclick=uploadFile;$('#catalogLink').onclick=makeLink;
    $('#catalogCopy').onclick=()=>{const v=$('#catalogGenerated').value;if(v)navigator.clipboard?.writeText(v).then(()=>status('Copied'));};
   }
   const t=w();panel.querySelector('h3').textContent=t.title;panel.querySelector('.catalog-search-label').textContent=t.search;panel.querySelector('.catalog-select-label').textContent=t.choose;panel.querySelector('.catalog-price-label').textContent=t.price;panel.querySelector('.catalog-limit-label').textContent=t.limit;panel.querySelector('.catalog-expiry-label').textContent=t.expiry;panel.querySelector('.catalog-file-label').textContent=t.file;$('#catalogSave').textContent=t.save;$('#catalogUpload').textContent=t.upload;$('#catalogLink').textContent=t.link;$('#catalogCopy').textContent=t.copy;
   renderOptions();if(!selected&&products.length){selected=products[0].id;$('#catalogProduct').value=selected;selectProduct();}
  }catch(e){status(w().error+': '+e.message);}
 }
 function renderOptions(){const q=($('#catalogSearch')?.value||'').toLowerCase(),sel=$('#catalogProduct');if(!sel)return;const match=products.filter(p=>(p.name+' '+p.id+' '+p.category).toLowerCase().includes(q));sel.replaceChildren();for(const p of match)sel.add(new Option(p.name+' (#'+p.id+')',p.id));if(match.length){sel.value=match.some(p=>p.id===selected)?selected:match[0].id;selected=sel.value;selectProduct();}}
 function selectProduct(){const p=products.find(x=>x.id===String($('#catalogProduct')?.value));if(!p)return;selected=p.id;$('#catalogPrice').value=p.price??0;$('#catalogLimit').value=p.maxDownloads||1;$('#catalogExpiry').value=p.expiryDays||30;$('#catalogGenerated').value='';$('#catalogFileInfo').textContent=p.fileName?(p.fileName+' — '+(p.fileSize/1073741824).toFixed(2)+' GB'):'لم يتم رفع ملف لهذا المنتج';status('');}
 async function saveProduct(){try{await api('/api/catalog/manage','PUT',{productId:selected,price:$('#catalogPrice').value,maxDownloads:$('#catalogLimit').value,expiryDays:$('#catalogExpiry').value});status(w().saved);await loadManager();}catch(e){status(w().error+': '+e.message);}}
 async function uploadFile(){
  const file=$('#catalogFile').files?.[0];if(!file){status('اختر ملفاً أولاً');return;}if(file.size>8*1024*1024*1024){status('الحد الأعلى 8GB');return;}
  const button=$('#catalogUpload'),progress=$('#catalogProgress');button.disabled=true;progress.hidden=false;progress.value=0;
  try{
   const init=await api('/api/storage/multipart/init','POST',{productId:selected,name:file.name,size:file.size});
   const parts=[],parallel=3;let next=0,done=0;
   async function worker(){while(true){const i=next++;if(i>=init.urls.length)return;const part=init.urls[i],chunk=file.slice((part.partNumber-1)*init.partSize,Math.min(file.size,part.partNumber*init.partSize));const res=await fetch(part.url,{method:'PUT',body:chunk});if(!res.ok)throw Error('Upload part '+part.partNumber+' failed: '+res.status);const etag=res.headers.get('ETag');if(!etag)throw Error('R2 CORS must expose the ETag response header');parts.push({PartNumber:part.partNumber,ETag:etag});done+=chunk.size;progress.value=Math.round(done/file.size*100);}}
   await Promise.all(Array.from({length:Math.min(parallel,init.urls.length)},worker));
   await api('/api/storage/multipart/complete','POST',{uploadId:init.uploadId,parts});status(w().uploaded);$('#catalogFileInfo').textContent=file.name+' — '+(file.size/1073741824).toFixed(2)+' GB';await loadManager();
  }catch(e){status(w().error+': '+e.message);}finally{button.disabled=false;}
 }
 async function makeLink(){try{const d=await api('/api/download-links','POST',{productId:selected,limit:$('#catalogLimit').value,expiryDays:$('#catalogExpiry').value});$('#catalogGenerated').value=d.url;status(w().created+' — '+d.limit+' downloads / '+d.expiryDays+' days');}catch(e){status(w().error+': '+e.message);}}
 async function open(){await new Promise(r=>setTimeout(r,250));if($('#adminDialog')?.open&&!$('#editView')?.hidden)loadManager();}
 document.querySelector('#adminButton')?.addEventListener('click',open);document.querySelector('#footerAdmin')?.addEventListener('click',open);
 const dialog=$('#adminDialog');if(dialog)new MutationObserver(()=>{if(dialog.open&&!$('#editView')?.hidden)loadManager();}).observe(dialog,{attributes:true,attributeFilter:['open']});
 loadCatalog();
})();