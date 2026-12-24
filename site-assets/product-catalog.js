const catalogCopy={
  ar:{title:'كتالوج المنتجات',all:'الكل',maps:'خرائط و MLO',cars:'مركبات',scripts:'سكربتات',pvp:'PVP',count:n=>`${n} منتج مع معاينة فيديو`,order:'افتح تذكرة للطلب ↗',file:'ملف الفيديو',error:'تعذّر تشغيل المعاينة. افتح الفيديو مباشرة.'},
  en:{title:'Product catalog',all:'All',maps:'Maps & MLOs',cars:'Vehicles',scripts:'Scripts',pvp:'PVP',count:n=>`${n} products with video previews`,order:'Open a ticket to order ↗',file:'Video file',error:'Preview could not play. Open the video directly.'},
  fr:{title:'Catalogue des produits',all:'Tout',maps:'Maps et MLO',cars:'Véhicules',scripts:'Scripts',pvp:'PVP',count:n=>`${n} produits avec aperçu vidéo`,order:'Commander via un ticket ↗',file:'Fichier vidéo',error:'La vidéo ne peut pas être lue. Ouvrez-la directement.'},
  tr:{title:'Ürün kataloğu',all:'Tümü',maps:'Haritalar ve MLO',cars:'Araçlar',scripts:'Scriptler',pvp:'PVP',count:n=>`${n} ürün, video önizlemesiyle`,order:'Sipariş için bilet aç ↗',file:'Video dosyası',error:'Önizleme oynatılamadı. Videoyu doğrudan açın.'}
};
const catalogNodes={products:document.querySelector('#catalogProducts'),count:document.querySelector('#catalogCount'),title:document.querySelector('[data-catalog-title]'),filters:[...document.querySelectorAll('[data-filter]')]};
let catalogItems=[];
function renderCatalog(){
  const lang=document.querySelector('#language')?.value||'ar';
  const words=catalogCopy[lang]||catalogCopy.ar;
  if(catalogNodes.title)catalogNodes.title.textContent=words.title;
  catalogNodes.filters.forEach(button=>button.textContent=words[button.dataset.filter]||words.all);
  const active=document.querySelector('[data-filter].is-active')?.dataset.filter||'all';
  const shown=catalogItems.filter(item=>active==='all'||item.category===active);
  catalogNodes.count.textContent=words.count(shown.length);
  catalogNodes.products.replaceChildren();
  for(const item of shown){
    const card=document.createElement('article');card.className='file-product catalog-product';
    const media=document.createElement('div');media.className='catalog-video-wrap';
    const video=document.createElement('video');video.controls=true;video.preload='metadata';video.playsInline=true;video.setAttribute('aria-label',item.name);
    const source=document.createElement('source');source.src=item.url;source.type='video/mp4';video.append(source);
    const failure=document.createElement('p');failure.className='catalog-video-error';failure.hidden=true;
    const direct=document.createElement('a');direct.href=item.url;direct.target='_blank';direct.rel='noopener';direct.textContent=words.error;
    failure.append(direct);video.addEventListener('error',()=>{failure.hidden=false;});
    media.append(video,failure);
    const body=document.createElement('div');body.className='file-product-body';
    const heading=document.createElement('div');heading.className='file-product-heading';
    const release=document.createElement('span');release.className='file-release';release.textContent='FiveM';
    const type=document.createElement('span');type.className='file-extension';type.textContent=item.category.toUpperCase();heading.append(release,type);
    const title=document.createElement('h3');title.dir='auto';title.textContent=item.name;
    const file=document.createElement('p');file.className='catalog-file-name';file.dir='ltr';file.textContent=`${words.file}: ${item.fileName}`;
    const bottom=document.createElement('div');bottom.className='file-product-bottom';
    const order=document.createElement('a');order.className='file-order';order.href='https://discord.com/channels/1541287033337675826';order.target='_blank';order.rel='noopener';order.textContent=words.order;bottom.append(order);
    body.append(heading,title,file,bottom);card.append(media,body);catalogNodes.products.append(card);
  }
}
for(const button of catalogNodes.filters)button.addEventListener('click',()=>{catalogNodes.filters.forEach(other=>other.classList.toggle('is-active',other===button));renderCatalog();});
document.querySelector('#language')?.addEventListener('change',renderCatalog);
fetch('product-catalog.json').then(response=>{if(!response.ok)throw Error();return response.json();}).then(data=>{catalogItems=data.products;renderCatalog();}).catch(()=>{catalogNodes.count.textContent='تعذّر تحميل المنتجات';});
