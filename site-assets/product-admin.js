(()=> {
 const $=s=>document.querySelector(s);
 const words={ar:{title:'إدارة المنتجات والتحميل',search:'ابحث بالاسم أو رقم المنتج',choose:'اختر المنتج',price:'السعر بالدولار',url:'رابط ملف التحميل (HTTPS)',limit:'عدد مرات التحميل المسموح',save:'حفظ المنتج',link:'إنشاء رابط تحميل',copy:'نسخ الرابط',saved:'تم حفظ المنتج',created:'تم إنشاء الرابط — صالح 30 يومًا',error:'تعذّر إتمام العملية',noLink:'أضف رابط ملف التحميل أولاً'},en:{title:'Product & download manager',search:'Search by name or product ID',choose:'Choose a product',price:'Price (USD)',url:'Download file URL (HTTPS)',limit:'Allowed downloads',save:'Save product',link:'Generate download link',copy:'Copy link',saved:'Product saved',created:'Link created — valid for 30 days',error:'Unable to complete',noLink:'Add a download URL first'}};
 let products=[],selected=null;
 const lang=()=>$('#language')?.value==='en'?'en':'ar';
 async function api(url,method='GET',data){const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d;}
 function setStatus(s){const el=$('#catalogFeedback');if(el)el.textContent=s;}
 async function loadCatalog(){const d=await api('/api/catalog');products=d.products||[];applyPrices();}
 function applyPrices(){for(const p of products){document.querySelectorAll('[data-product-id="'+CSS.escape(String(p.id))+'"]').forEach(card=>{const price=card.querySelector('.file-price b');if(price)price.textContent='$'+p.price;});}}
 async function loadManager(){
  try{const d=await api('/api/catalog/manage');products=d.products||[];applyPrices();
   let panel=$('#catalogManager');if(!panel){panel=document.createElement('section');panel.id='catalogManager';panel.className='catalog-manager';panel.innerHTML='<hr><h3></h3><label class="field"><span class="catalog-search-label"></span><input id="catalogSearch" type="search"></label><label class="field"><span class="catalog-select-label"></span><select id="catalogProduct"></select></label><label class="field"><span class="catalog-price-label"></span><input id="catalogPrice" type="number" min="0" max="100000" step="0.01"></label><label class="field"><span class="catalog-url-label"></span><input id="catalogUrl" type="url" placeholder="https://..."></label><label class="field"><span class="catalog-limit-label"></span><input id="catalogLimit" type="number" min="1" max="10000" step="1" value="1"></label><div class="actions"><button type="button" class="primary" id="catalogSave"></button><button type="button" class="secondary" id="catalogLink"></button></div><label class="field"><span>Download URL</span><input id="catalogGenerated" readonly></label><button type="button" class="secondary" id="catalogCopy"></button><p id="catalogFeedback" role="status"></p>';
    $('#editView').append(panel);
    $('#catalogProduct').onchange=selectProduct;
    $('#catalogSearch').oninput=renderOptions;
    $('#catalogSave').onclick=saveProduct;
    $('#catalogLink').onclick=makeLink;
    $('#catalogCopy').onclick=()=>{const v=$('#catalogGenerated').value;if(v)navigator.clipboard?.writeText(v).then(()=>setStatus('Copied'));};
   }
   const w=words[lang()];panel.querySelector('h3').textContent=w.title;panel.querySelector('.catalog-search-label').textContent=w.search;panel.querySelector('.catalog-select-label').textContent=w.choose;panel.querySelector('.catalog-price-label').textContent=w.price;panel.querySelector('.catalog-url-label').textContent=w.url;panel.querySelector('.catalog-limit-label').textContent=w.limit;$('#catalogSave').textContent=w.save;$('#catalogLink').textContent=w.link;$('#catalogCopy').textContent=w.copy;
   renderOptions();if(!selected&&products.length){selected=products[0].id;$('#catalogProduct').value=selected;selectProduct();}
  }catch(e){setStatus(words[lang()].error+': '+e.message);}
 }
 function renderOptions(){const q=($('#catalogSearch')?.value||'').toLowerCase();const sel=$('#catalogProduct');if(!sel)return;const match=products.filter(p=>(p.name+' '+p.id+' '+p.category).toLowerCase().includes(q));sel.replaceChildren();for(const p of match){const o=new Option(p.name+'  (#'+p.id+')',p.id);sel.add(o);}if(match.length){sel.value=match.some(p=>p.id===selected)?selected:match[0].id;selected=sel.value;selectProduct();}}
 function selectProduct(){const p=products.find(x=>x.id===String($('#catalogProduct')?.value));if(!p)return;selected=p.id;$('#catalogPrice').value=p.price??0;$('#catalogUrl').value=p.downloadUrl||'';$('#catalogLimit').value=p.maxDownloads||1;$('#catalogGenerated').value='';setStatus('');}
 async function saveProduct(){try{const p=await api('/api/catalog/manage','PUT',{productId:selected,price:$('#catalogPrice').value,downloadUrl:$('#catalogUrl').value,maxDownloads:$('#catalogLimit').value});setStatus(words[lang()].saved);await loadCatalog();await loadManager();}catch(e){setStatus(words[lang()].error+': '+e.message);}}
 async function makeLink(){try{const d=await api('/api/download-links','POST',{productId:selected});$('#catalogGenerated').value=d.url;setStatus(words[lang()].created);}catch(e){setStatus(words[lang()].error+': '+e.message);}}
 async function open(){await new Promise(r=>setTimeout(r,250));if($('#adminDialog')?.open&&!$('#editView')?.hidden)loadManager();}
 document.querySelector('#adminButton')?.addEventListener('click',open);
 document.querySelector('#footerAdmin')?.addEventListener('click',open);
 const dialog=$('#adminDialog');if(dialog){new MutationObserver(()=>{if(dialog.open&&!$('#editView')?.hidden)loadManager();}).observe(dialog,{attributes:true,attributeFilter:['open']});}
 loadCatalog().catch(()=>{});
 document.addEventListener('nox:catalog-refresh',loadCatalog);
})();