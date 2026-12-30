const videoWords={
  ar:{titles:{maps:'الخرائط',scripts:'السكربتات',pvp:'ساحات PVP'},count:n=>`${n} منتج للمعاينة`,search:'ابحث داخل القسم…',sort:'ترتيب المنتجات',newest:'الأحدث أولاً',low:'السعر: الأقل أولاً',high:'السعر: الأعلى أولاً',empty:'لا توجد منتجات في هذا القسم حاليًا.',loadError:'تعذّر تحميل المنتجات. حدّث الصفحة وحاول مرة أخرى.',order:'افتح تذكرة للطلب ↗',file:'ملف الفيديو',error:'تعذّر تشغيل المعاينة. افتح الفيديو مباشرة.'},
  en:{titles:{maps:'Maps',scripts:'Scripts',pvp:'PVP Arenas'},count:n=>`${n} products`,search:'Search this category…',sort:'Sort products',newest:'Newest first',low:'Price: low to high',high:'Price: high to low',empty:'No products are available in this category yet.',loadError:'Products could not load. Refresh and try again.',order:'Open a ticket to order ↗',file:'Video file',error:'Preview could not play. Open the video directly.'},
  fr:{titles:{maps:'Maps',scripts:'Scripts',pvp:'Arènes PVP'},count:n=>`${n} produits`,search:'Rechercher dans cette catégorie…',sort:'Trier les produits',newest:'Plus récents',low:'Prix croissant',high:'Prix décroissant',empty:'Aucun produit disponible dans cette catégorie pour le moment.',loadError:'Impossible de charger les produits. Actualisez la page.',order:'Commander via un ticket ↗',file:'Fichier vidéo',error:'La vidéo ne peut pas être lue. Ouvrez-la directement.'},
  tr:{titles:{maps:'Haritalar',scripts:'Scriptler',pvp:'PVP Arenaları'},count:n=>`${n} ürün`,search:'Bu kategoride ara…',sort:'Ürünleri sırala',newest:'En yeniler',low:'Fiyat: artan',high:'Fiyat: azalan',empty:'Bu kategoride henüz ürün yok.',loadError:'Ürünler yüklenemedi. Sayfayı yenileyip tekrar deneyin.',order:'Sipariş için bilet aç ↗',file:'Video dosyası',error:'Önizleme oynatılamadı. Videoyu doğrudan açın.'}
};
const videoContainer=document.querySelector('[data-product-category]');
const videoCount=document.querySelector('[data-video-product-count]');
async function renderProductVideos(){
  if(!videoContainer)return;
  const category=videoContainer.dataset.productCategory;
  const lang=document.querySelector('#language')?.value||'ar';
  const words=videoWords[lang]||videoWords.ar;
  const pageTitle=document.querySelector('[data-video-page-title]');
  if(pageTitle)pageTitle.textContent=words.titles[category]||category.toUpperCase();
  videoContainer.querySelectorAll('.video-product-card').forEach(card=>card.remove());
  videoContainer.parentElement?.querySelector('.category-toolbar')?.remove();
  let loading=document.createElement('div');loading.className='category-loading-grid';for(let i=0;i<3;i++){const skeleton=document.createElement('div');skeleton.className='category-skeleton';skeleton.setAttribute('aria-hidden','true');loading.append(skeleton);}videoContainer.before(loading);
  try{
    const response=await fetch('/product-videos.json',{cache:'no-cache'});
    if(!response.ok)throw Error();
    const catalog=await response.json();
    const items=catalog.products.filter(item=>item.category===category);
    loading.remove();
    if(videoCount)videoCount.textContent=words.count(items.length);
    if(!items.length){const empty=document.createElement('p');empty.className='catalog-empty-state';empty.textContent=words.empty;videoContainer.append(empty);return;}
    for(const item of items){
      const card=document.createElement('article');card.className='file-product catalog-product video-product-card';card.id=`product-${item.id}`;card.dataset.productId=String(item.id);card.dataset.productName=item.name;card.dataset.productPrice=String(Array.isArray(item.price)?Math.min(...item.price):item.price??0);
      const media=document.createElement('div');media.className='catalog-video-wrap';
      const video=document.createElement('video');video.controls=true;video.preload='none';video.playsInline=true;video.setAttribute('aria-label',item.name);
      const source=document.createElement('source');source.dataset.src=item.url;source.type='video/mp4';video.append(source);
      const loadPoster=()=>{if(!video.poster&&item.poster)video.poster=item.poster;};
      const loadVideo=()=>{loadPoster();if(!source.src){source.src=source.dataset.src;video.load();}};
      video.addEventListener('play',loadVideo,{once:true});
      if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){loadPoster();observer.disconnect();}},{rootMargin:'300px'});observer.observe(video);}else{loadPoster();}
      const failure=document.createElement('p');failure.className='catalog-video-error';failure.hidden=true;
      const direct=document.createElement('a');direct.href=item.url;direct.target='_blank';direct.rel='noopener';direct.textContent=words.error;
      failure.append(direct);video.addEventListener('error',()=>{failure.hidden=false;});media.append(video,failure);
      const body=document.createElement('div');body.className='file-product-body';
      const heading=document.createElement('div');heading.className='file-product-heading';
      const id=document.createElement('span');id.className='product-id';id.textContent=`#${item.id}`;id.setAttribute('aria-label',`Product ID ${item.id}`);
      const release=document.createElement('span');release.className='file-release';release.textContent='FiveM';
      const type=document.createElement('span');type.className='file-extension';type.textContent=category.toUpperCase();heading.append(type);
      const title=document.createElement('h3');title.dir='auto';title.textContent=item.name;
      const bottom=document.createElement('div');bottom.className='file-product-bottom';
      const price=document.createElement('div');price.className='file-price';const liveCatalog=window.noxLiveCatalog||{};const livePrice=liveCatalog[String(item.id)]?.price;const prices=Array.isArray(livePrice??item.price)?(livePrice??item.price):[livePrice??item.price];prices.forEach((value,index)=>{if(index){const separator=document.createElement('span');separator.className='file-price-separator';separator.textContent='/';price.append(separator);}const amount=document.createElement('b');amount.textContent=`$${value}`;const currency=document.createElement('span');currency.textContent='USD';price.append(amount,currency);});
      const order=document.createElement('a');order.className='file-order';order.href='https://discord.com/channels/1541287033337675826';order.target='_blank';order.rel='noopener';order.textContent=words.order;bottom.append(price,order);
      heading.prepend(id);heading.append(release);body.append(heading,title,bottom);card.append(media,body);videoContainer.append(card);
    }
    const toolbar=document.createElement('div');toolbar.className='category-toolbar';
    const search=document.createElement('input');search.type='search';search.className='category-search';search.placeholder=words.search;search.setAttribute('aria-label',words.search);
    const sort=document.createElement('select');sort.className='category-sort';sort.setAttribute('aria-label',words.sort);
    [['newest',words.newest],['low',words.low],['high',words.high]].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;sort.append(option);});
    const resultCount=document.createElement('span');resultCount.className='category-result-count';toolbar.append(search,sort,resultCount);videoContainer.before(toolbar);
    const filterCards=()=>{const query=search.value.trim().toLocaleLowerCase();const cards=[...videoContainer.querySelectorAll('.file-product')];const visible=cards.filter(card=>{const name=(card.dataset.productName||card.querySelector('h3')?.textContent||'').toLocaleLowerCase();const match=name.includes(query);card.hidden=!match;return match;});const price=card=>Number(card.dataset.productPrice||card.querySelector('.file-price b')?.textContent?.replace(/[^0-9.]/g,'')||0);if(sort.value==='low')visible.sort((a,b)=>price(a)-price(b));if(sort.value==='high')visible.sort((a,b)=>price(b)-price(a));visible.forEach(card=>videoContainer.append(card));resultCount.textContent=visible.length+'/'+cards.length;};
    search.addEventListener('input',filterCards);sort.addEventListener('change',filterCards);filterCards();
  }catch{loading?.remove();if(videoCount)videoCount.textContent=words.loadError;const empty=document.createElement('p');empty.className='catalog-empty-state';empty.textContent=words.loadError;videoContainer.append(empty);}
}
renderProductVideos();
document.querySelector('#language')?.addEventListener('change',renderProductVideos);

(async()=>{
 try{
  const response=await fetch('/api/catalog',{cache:'no-store'});
  if(!response.ok)return;
  const data=await response.json();
  window.noxLiveCatalog=Object.fromEntries((data.products||[]).map(product=>[String(product.id),product]));
  for(const card of document.querySelectorAll('[data-product-id]')){
   const product=window.noxLiveCatalog[card.dataset.productId];
   const price=card.querySelector('.file-price b');
   if(product&&price)price.textContent='$'+product.price;
  }
 }catch(error){console.warn('NOX live catalog prices unavailable',error);}
})();
