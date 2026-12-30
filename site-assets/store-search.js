const categoryNames={maps:{ar:'خرائط',en:'Maps',fr:'Maps',tr:'Haritalar'},cars:{ar:'سيارات',en:'Cars',fr:'Véhicules',tr:'Araçlar'},scripts:{ar:'سكربتات',en:'Scripts',fr:'Scripts',tr:'Scriptler'},pvp:{ar:'PVP',en:'PVP',fr:'PVP',tr:'PVP'},files:{ar:'ملفات',en:'Files',fr:'Fichiers',tr:'Dosyalar'}};
const categoryTerms={maps:'maps خرائط ماب مابات',cars:'cars سيارة سيارات مركبة مركبات',scripts:'scripts سكربت سكربتات',pvp:'pvp لاعب ضد لاعب',files:'files ملف ملفات'};
const staticProducts=[
  {id:8293,name:'Emergency Services Vehicle Pack',category:'cars',page:'cars.html'},
  {id:8294,name:'VIP Vehicle Pack',category:'cars',page:'cars.html'},
  {id:8295,name:'Police Vehicle Pack',category:'cars',page:'cars.html'},
  {id:8296,name:'Cars 60',category:'cars',page:'cars.html'},
  {id:8297,name:'Vehicle Pack',category:'cars',page:'cars.html'},
  {id:8298,name:'RT Resource Files',category:'files',page:'files.html'},
  {id:8299,name:'MT Resource Files',category:'files',page:'files.html'},
  {name:'Respect Arena Files',category:'files',page:'files.html',anchor:'respect-arena-files'},
];
const getSearchLanguage=()=>document.querySelector('#language')?.value||'ar';
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const searchWords={ar:{placeholder:'ابحث في المتجر…',empty:'لا توجد منتجات مطابقة',all:'المنتجات'},en:{placeholder:'Search store…',empty:'No matching products',all:'Products'},fr:{placeholder:'Rechercher…',empty:'Aucun produit correspondant',all:'Produits'},tr:{placeholder:'Mağazada ara…',empty:'Eşleşen ürün yok',all:'Ürünler'}};
const header=document.querySelector('header');
if(header){
  const searchHost=header.querySelector('.header-lower')||header;
  const box=document.createElement('div');box.className='store-search';box.innerHTML='<label class="store-search-label" for="storeSearchInput">⌕</label><input id="storeSearchInput" type="search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="storeSearchResults"><div id="storeSearchResults" class="store-search-results" role="listbox" hidden></div>';
  searchHost.append(box);
  const input=box.querySelector('input'), results=box.querySelector('[role=listbox]');
  const words=()=>searchWords[getSearchLanguage()]||searchWords.ar;
  function addId(card,id){let heading=card.querySelector('.file-product-heading');if(!heading){heading=document.createElement('div');heading.className='file-product-heading';card.querySelector('.file-product-body')?.prepend(heading);}const badge=document.createElement('span');badge.className='product-id';badge.textContent=`#${id}`;badge.setAttribute('aria-label',`Product ID ${id}`);heading.prepend(badge);}
  // Match static cards by page-local order so links remain stable.
  const page=location.pathname.split('/').pop();
  const onPage=staticProducts.filter(x=>x.page===page);
  document.querySelectorAll('.file-products article:not([id])').forEach((card,index)=>{const item=onPage[index];if(item){card.id=`product-${item.id}`;addId(card,item.id);}});
  async function load(){try{const r=await fetch('product-videos.json',{cache:'force-cache'});if(!r.ok)throw Error();const json=await r.json();return [...json.products.map(x=>({...x,page:`${x.category}.html`})),...staticProducts];}catch{return staticProducts;}}
  let catalog=[];load().then(items=>{catalog=items;if(input.value)render();});
  function render(){const query=normalize(input.value);results.replaceChildren();if(!query){results.hidden=true;input.setAttribute('aria-expanded','false');return;}const found=catalog.filter(x=>normalize(`${x.name} ${x.category} ${categoryTerms[x.category]||''} ${x.id}`).includes(query)).slice(0,10);if(!found.length){const none=document.createElement('div');none.className='store-search-empty';none.textContent=words().empty;results.append(none);}for(const item of found){const link=document.createElement('a');link.className='store-search-result';link.role='option';link.href=`${item.page}#${item.anchor||`product-${item.id}`}`;const title=document.createElement('strong');title.textContent=item.name;const meta=document.createElement('span');meta.textContent=`${item.id ? `#${item.id} · ` : ''}${(categoryNames[item.category]||categoryNames.files)[getSearchLanguage()]}`;link.append(title,meta);results.append(link);}results.hidden=false;input.setAttribute('aria-expanded','true');}
  input.placeholder=words().placeholder;input.addEventListener('input',render);input.addEventListener('focus',()=>{if(input.value)render();});document.querySelector('#language')?.addEventListener('change',()=>{input.placeholder=words().placeholder;render();});
  document.addEventListener('click',e=>{if(!box.contains(e.target)){results.hidden=true;input.setAttribute('aria-expanded','false');}});input.addEventListener('keydown',e=>{if(e.key==='Escape'){results.hidden=true;input.setAttribute('aria-expanded','false');}if(e.key==='ArrowDown'){results.querySelector('a')?.focus();}});
}
