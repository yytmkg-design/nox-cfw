(()=>{
 const $=s=>document.querySelector(s);
 const words={
  ar:{title:'إدارة أسعار المنتجات',search:'ابحث بالاسم أو رقم المنتج',choose:'اختر المنتج',price:'السعر بالدولار',save:'حفظ السعر',saved:'تم حفظ السعر',error:'تعذّر حفظ السعر'},
  en:{title:'Product price management',search:'Search by name or product ID',choose:'Choose a product',price:'Price (USD)',save:'Save price',saved:'Price saved',error:'Unable to save price'}
 };
 let products=[],selected=null;
 const lang=()=>$('#language')?.value==='en'?'en':'ar',w=()=>words[lang()];
 async function api(url,method='GET',data){
  const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});
  let d;try{d=await r.json();}catch{d={};}
  if(!r.ok)throw Error((d.error||('HTTP '+r.status))+' ['+r.status+']');
  return d;
 }
 function status(v){const el=$('#catalogFeedback');if(el)el.textContent=v;}
 async function loadCatalog(){try{const d=await api('/api/catalog');products=d.products||[];applyPrices();}catch{}}
 function applyPrices(){
  for(const p of products)document.querySelectorAll('[data-product-id="'+CSS.escape(String(p.id))+'"]').forEach(card=>{
   const price=card.querySelector('.file-price b');if(price)price.textContent='$'+p.price;
  });
 }
 async function loadManager(){
  try{
   const d=await api('/api/catalog/manage');products=d.products||[];applyPrices();
   let panel=$('#catalogManager');
   if(!panel){
    panel=document.createElement('section');panel.id='catalogManager';panel.className='catalog-manager';
    panel.innerHTML='<hr><h3></h3><label class="field"><span class="catalog-search-label"></span><input id="catalogSearch" type="search"></label><label class="field"><span class="catalog-select-label"></span><select id="catalogProduct"></select></label><label class="field"><span class="catalog-price-label"></span><input id="catalogPrice" type="number" min="0" max="100000" step="0.01"></label><button type="button" class="primary" id="catalogSave"></button><p id="catalogFeedback" role="status"></p>';
    $('#editView').append(panel);
    $('#catalogProduct').onchange=selectProduct;
    $('#catalogSearch').oninput=renderOptions;
    $('#catalogSave').onclick=saveProduct;
   }
   const t=w();
   panel.querySelector('h3').textContent=t.title;
   panel.querySelector('.catalog-search-label').textContent=t.search;
   panel.querySelector('.catalog-select-label').textContent=t.choose;
   panel.querySelector('.catalog-price-label').textContent=t.price;
   $('#catalogSave').textContent=t.save;
   renderOptions();
   if(!selected&&products.length){selected=products[0].id;$('#catalogProduct').value=selected;selectProduct();}
  }catch(e){status(w().error+': '+e.message);}
 }
 function renderOptions(){
  const q=($('#catalogSearch')?.value||'').toLowerCase(),sel=$('#catalogProduct');if(!sel)return;
  const match=products.filter(p=>(p.name+' '+p.id+' '+p.category).toLowerCase().includes(q));
  sel.replaceChildren();
  for(const p of match)sel.add(new Option(p.name+' (#'+p.id+')',p.id));
  if(match.length){sel.value=match.some(p=>p.id===selected)?selected:match[0].id;selected=sel.value;selectProduct();}
 }
 function selectProduct(){
  const p=products.find(x=>x.id===String($('#catalogProduct')?.value));if(!p)return;
  selected=p.id;$('#catalogPrice').value=p.price??0;status('');
 }
 async function saveProduct(){
  try{
   await api('/api/catalog/manage','PUT',{productId:selected,price:$('#catalogPrice').value});
   const p=products.find(x=>x.id===String(selected));if(p)p.price=Number($('#catalogPrice').value);
   applyPrices();status(w().saved);
  }catch(e){status(w().error+': '+e.message);}
 }
 async function open(){await new Promise(r=>setTimeout(r,250));if($('#adminDialog')?.open&&!$('#editView')?.hidden)loadManager();}
 document.querySelector('#adminButton')?.addEventListener('click',open);
 document.querySelector('#footerAdmin')?.addEventListener('click',open);
 const dialog=$('#adminDialog');
 if(dialog)new MutationObserver(()=>{if(dialog.open&&!$('#editView')?.hidden)loadManager();}).observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('DOMContentLoaded',loadCatalog);
})();
