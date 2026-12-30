const $=s=>document.querySelector(s);
const keys=['navStatus','navResources','navPayments','admin','headline','intro','check','discord','statusTitle','loading','statusNote','resourcesTitle','categories','maps','mapsText','cars','carsText','scripts','scriptsText','files','filesText','paymentTitle','paymentNote','contactTitle','contactText','contactButton','loginHelp','password','login','discordLogin','discordHint','save','logout'];
const translations={
en:['Service status','Resources','Payments','Admin panel','Build your server\nwith NOX CFW','Explore maps, vehicles, scripts and server files.\nContact us on Discord for enquiries and orders.','View service status ↙','Open Discord server ↗','Store and service status','Updating','Service statuses are updated by our team.','FiveM resource categories','Resource categories','Maps','New spaces for your server world.','Cars','A different presence on every street.','Scripts','Ideas that add to the experience.','Files','Resources to complete your project.','Choose your payment method.','Contact the team on Discord for purchases and payment details.','NOX Discord community','See how many members are here and online.','Contact the team ↗','Use the local administrator password or your Discord administrator role.','Password','Sign in','Sign in with Discord','Discord login requires application credentials in .env.','Save changes','Sign out'],
fr:['État des services','Ressources','Paiements','Administration','Développez votre serveur\navec NOX CFW','Maps, véhicules, scripts et fichiers FiveM.\nCréez une expérience à votre image.','Voir les services ↙','Ouvrir Discord ↗','État de la boutique et des services','Actualisation','Les états sont actualisés par notre équipe.','Les détails font la différence.','Catégories','Maps','De nouveaux espaces pour votre serveur.','Véhicules','Une présence unique dans chaque rue.','Scripts','Des idées pour enrichir votre expérience.','Fichiers','Des ressources pour votre projet.','Choisissez votre moyen de paiement.','Contactez notre équipe sur Discord pour les achats et paiements.','Communauté NOX sur Discord','Découvrez le nombre de membres et de personnes en ligne.','Contacter l’équipe ↗','Utilisez le mot de passe local ou votre rôle administrateur Discord.','Mot de passe','Connexion','Connexion Discord','Configurez les identifiants Discord dans .env.','Enregistrer','Déconnexion'],
tr:['Hizmet durumu','Kaynaklar','Ödemeler','Yönetim','Sunucunu geliştir\nNOX CFW ile','FiveM haritaları, araçları, scriptleri ve dosyaları.\nKendi kimliğinle bir deneyim oluştur.','Hizmet durumunu gör ↙','Discord sunucusunu aç ↗','Mağaza ve hizmet durumu','Güncelleniyor','Durumlar yönetim ekibi tarafından güncellenir.','Fark yaratan detaylar.','Kaynak kategorileri','Haritalar','Sunucun için yeni alanlar.','Araçlar','Her sokakta farklı bir duruş.','Scriptler','Deneyime katkı sağlayan fikirler.','Dosyalar','Projeni tamamlayan kaynaklar.','Ödeme yöntemini seç.','Satın alma ve ödeme bilgileri için Discord ekibine ulaş.','NOX Discord topluluğu','Topluluğumuzdaki üye ve çevrimiçi kişi sayısını görün.','Ekibe ulaş ↗','Yerel yönetici şifresini veya Discord yönetici rolünü kullan.','Şifre','Giriş yap','Discord ile giriş','Discord girişini .env dosyasından yapılandır.','Değişiklikleri kaydet','Çıkış']};
const arabic={};document.querySelectorAll('[data-t]').forEach(e=>arabic[e.dataset.t]=e.innerHTML);
const labels={ar:['المتجر','التحويلات','الطلبات','تسليم الملفات','الدعم الفني','التذاكر 🎫'],en:['Store','Transfers','Orders','File delivery','Technical support','Tickets 🎫'],fr:['Boutique','Transferts','Commandes','Livraison des fichiers','Assistance technique','Tickets 🎫'],tr:['Mağaza','Transferler','Siparişler','Dosya teslimi','Teknik destek','Biletler 🎫']};
const stateText={ar:{open:'مفتوح',available:'متاحة',delivering:'جاري التسليم',closed:'مغلق',maintenance:'صيانة'},en:{open:'Open',available:'Available',delivering:'Delivering',closed:'Closed',maintenance:'Maintenance'},fr:{open:'Ouvert',available:'Disponible',delivering:'Livraison en cours',closed:'Fermé',maintenance:'Maintenance'},tr:{open:'Açık',available:'Kullanılabilir',delivering:'Teslim ediliyor',closed:'Kapalı',maintenance:'Bakım'}};
const messages={ar:{live:'متصل بالخدمات',offline:'تعذّر تحديث الحالات',updated:'آخر تحقق: ',saved:'تم حفظ الحالات بنجاح',error:'تعذّر إتمام العملية. تحقق من الاتصال أو كلمة المرور.',loginError:'كلمة المرور غير صحيحة، أو تجاوزت المحاولات المتاحة.'},en:{live:'Services connected',offline:'Unable to refresh',updated:'Last checked: ',saved:'Statuses saved',error:'Unable to complete. Check your connection or password.',loginError:'Incorrect password or too many attempts.'},fr:{live:'Services connectés',offline:'Actualisation impossible',updated:'Dernière vérification : ',saved:'États enregistrés',error:'Échec. Vérifiez la connexion ou le mot de passe.',loginError:'Mot de passe incorrect ou trop de tentatives.'},tr:{live:'Hizmetlere bağlı',offline:'Güncellenemedi',updated:'Son kontrol: ',saved:'Durumlar kaydedildi',error:'İşlem başarısız. Bağlantıyı veya şifreyi kontrol edin.',loginError:'Şifre yanlış veya çok fazla deneme.'}};
let lang=localStorage.getItem('nox-language')||'ar';if(!labels[lang])lang='ar';let statuses=null,connected=false,lastCheck=null;
const icons=["<svg viewBox=\"0 0 32 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10h24l-3-6H7zM6 10v17h20V10M12 27V17h8v10M4 10v3a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0v-3\"/></svg>","<svg viewBox=\"0 0 32 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 10h22l-5-5M27 22H5l5 5\"/></svg>","<svg viewBox=\"0 0 32 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"6\" width=\"20\" height=\"23\" rx=\"3\"/><path d=\"M12 6V3h10v3M12 13h10M12 19h10M12 24h6\"/></svg>","<svg viewBox=\"0 0 32 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 3v17m-6-6 6 6 6-6M5 21v7h22v-7\"/></svg>","<svg viewBox=\"0 0 32 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 18v-4a11 11 0 0 1 22 0v9c0 4-5 5-9 5\"/><rect x=\"3\" y=\"14\" width=\"6\" height=\"10\" rx=\"2\"/><rect x=\"23\" y=\"14\" width=\"6\" height=\"10\" rx=\"2\"/></svg>","<svg viewBox=\"0 0 32 34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h24v7a3 3 0 0 0 0 6v7H4v-7a3 3 0 0 0 0-6zM21 8v3m0 4v3m0 4v3\"/></svg>"];
function render(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';$('#language').value=lang;document.querySelectorAll('[data-t]').forEach(e=>{let value=lang==='ar'?arabic[e.dataset.t]:translations[lang][keys.indexOf(e.dataset.t)];if(e.dataset.t==='headline'||e.dataset.t==='intro'){if(lang==='ar')e.innerHTML=value;else{e.replaceChildren();value.split('\n').forEach((line,i)=>{if(i)e.append(document.createElement('br'));const span=document.createElement(i&&e.dataset.t==='headline'?'em':'span');span.textContent=line;e.append(span);});}}else e.textContent=value;});renderStatuses();}
function renderStatuses(){if(!$('#statusGrid'))return;$('#connection').textContent=messages[lang][connected?'live':'offline'];$('#updated').textContent=lastCheck?messages[lang].updated+lastCheck.toLocaleTimeString(lang):'';$('#statusGrid').replaceChildren();labels[lang].forEach((label,i)=>{const card=document.createElement('article');card.className='status-card';const icon=document.createElement('span');icon.className='status-icon';icon.innerHTML=icons[i];const content=document.createElement('div'),h=document.createElement('h3'),state=document.createElement('div');h.textContent=label;state.className='state '+(statuses?.[i]||'maintenance');const dot=document.createElement('span');dot.className='dot';state.append(dot,document.createTextNode(statuses?stateText[lang][statuses[i]]:'—'));content.append(h,state);card.append(icon,content);$('#statusGrid').append(card);});}
async function api(url,method='GET',data){const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const result=await r.json();if(r.status===401){location.replace('/login');throw Error('Sign in required');}if(!r.ok)throw Error(result.error);return result;}
async function refresh(){if(!$('#statusGrid'))return;try{const result=await api('/api/status');statuses=result.statuses;connected=true;lastCheck=new Date();}catch{connected=false;}renderStatuses();}
async function admin(){const me=await api('/api/me');$('#loginView').hidden=me.admin;$('#editView').hidden=!me.admin;$('#loginForm').hidden=!me.local;$('#discordLogin').hidden=!me.discord;$('#discordHint').hidden=me.discord;if(me.admin){$('#adminName').textContent=me.user;$('#editFields').replaceChildren();labels[lang].forEach((label,i)=>{const row=document.createElement('label');row.className='field';row.append(document.createTextNode(label));const select=document.createElement('select');select.name=String(i);Object.entries(stateText[lang]).forEach(([value,text])=>{const option=new Option(text,value);select.append(option);});select.value=statuses?.[i]||'closed';row.append(select);$('#editFields').append(row);});}}
async function openAdmin(){try{$('#feedback').textContent='';await refresh();await admin();$('#adminDialog').showModal();}catch{$('#feedback').textContent=messages[lang].error;}}
$('#adminButton').onclick=openAdmin;$('#footerAdmin').onclick=openAdmin;$('#closeDialog').onclick=()=>$('#adminDialog').close();
$('#language').onchange=e=>{lang=e.target.value;localStorage.setItem('nox-language',lang);render();if($('#adminDialog').open)admin().catch(()=>{});};
$('#loginForm').onsubmit=async e=>{e.preventDefault();try{await api('/api/login','POST',{password:$('#password').value});$('#password').value='';$('#feedback').textContent='';await admin();await refreshAccount();}catch{$('#feedback').textContent=messages[lang].loginError;}};
$('#editView').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{const values=[...$('#editFields').querySelectorAll('select')].map(e=>e.value);await api('/api/status','PUT',{statuses:values});await refresh();$('#feedback').textContent=messages[lang].saved;}catch{$('#feedback').textContent=messages[lang].error;}finally{button.disabled=false;}};
$('#logout').onclick=async()=>{try{await api('/api/logout','POST');location.replace('/login');return;await admin();await refreshAccount();$('#feedback').textContent='';}catch{$('#feedback').textContent=messages[lang].error;}};
$('#year').textContent=new Date().getFullYear();render();refresh();setInterval(refresh,30000);if(location.hash==='#admin')openAdmin();

function ruleLinks(){const names={ar:'القوانين الرسمية',en:'Official rules',fr:'Règlement officiel',tr:'Resmî kurallar'};document.querySelectorAll('[data-rule-link]').forEach(e=>e.textContent=names[lang]);}$('#language').addEventListener('change',ruleLinks);ruleLinks();

const accountWords={ar:['تسجيل الدخول بديسكورد','تسجيل الخروج','تسجيل الدخول يحتاج إعداد تطبيق ديسكورد في ملف .env.'],en:['Sign in with Discord','Sign out','Configure the Discord application in .env to enable sign-in.'],fr:['Connexion Discord','Déconnexion','Configurez l’application Discord dans .env.'],tr:['Discord ile giriş','Çıkış','Discord uygulamasını .env dosyasında yapılandırın.']};
let accountState=null;
function renderAccount(){const text=accountWords[lang];$('#accountLogin').textContent=text[0];$('#accountLogout').textContent=text[1];if(!accountState)return;$('#adminButton').hidden=!accountState.admin;$('#footerAdmin').hidden=!accountState.admin;$('#accountLogin').hidden=Boolean(accountState.user);$('#accountProfile').hidden=!accountState.user;$('#accountAvatar').src=accountState.avatar||'assets/logo.webp';$('#avatarButton').title=accountState.user||'';$('#accountMenuName').textContent=accountState.user||'';const badge=$('#accountRole');badge.hidden=!accountState.role;badge.textContent=accountState.role?.name||'';badge.classList.remove('is-admin');badge.style.color=accountState.role?.color||'';badge.style.borderColor=accountState.role?.color||'';}
async function refreshAccount(){try{accountState=await api('/api/me');window.noxAccountState=accountState;renderAccount();document.dispatchEvent(new Event('nox:account-ready'));}catch{window.noxAccountState=null;}}
$('#accountLogin').onclick=()=>{if(accountState?.discord)location.href='/auth/discord';else{alert(accountWords[lang][2]);}};
$('#accountLogout').onclick=async()=>{try{await api('/api/logout','POST');location.replace('/login');return;await refreshAccount();if($('#adminDialog').open)await admin();}catch{alert(messages[lang].error);}};
$('#language').addEventListener('change',renderAccount);refreshAccount();

function closeAccountMenu(){ $('#accountMenu').hidden=true;$('#avatarButton').setAttribute('aria-expanded','false');}
$('#avatarButton').onclick=()=>{const open=$('#accountMenu').hidden;$('#accountMenu').hidden=!open;$('#avatarButton').setAttribute('aria-expanded',String(open));};
document.addEventListener('click',e=>{if(!$('#accountProfile').contains(e.target))closeAccountMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#accountMenu').hidden){closeAccountMenu();$('#avatarButton').focus();}});
document.addEventListener('focusin',e=>{if(!$('#accountProfile').contains(e.target))closeAccountMenu();});

const languageNames={ar:'العربية',en:'English',fr:'Français',tr:'Türkçe'};
function updateLanguagePicker(){$('#languageFlag').src='assets/flag-'+lang+'.svg';$('#languageLabel').textContent=languageNames[lang];$('#languageMenu').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));}
function closeLanguagePicker(){$('#languageMenu').hidden=true;$('#languageButton').setAttribute('aria-expanded','false');}
for(const [code,name]of Object.entries(languageNames)){const button=document.createElement('button');button.type='button';button.dataset.lang=code;const img=document.createElement('img');img.src='assets/flag-'+code+'.svg';img.alt='';button.append(img,document.createTextNode(name));button.onclick=()=>{$('#language').value=code;$('#language').dispatchEvent(new Event('change'));closeLanguagePicker();$('#languageButton').focus();};$('#languageMenu').append(button);}
$('#languageButton').onclick=()=>{const open=$('#languageMenu').hidden;$('#languageMenu').hidden=!open;$('#languageButton').setAttribute('aria-expanded',String(open));};
$('#language').addEventListener('change',updateLanguagePicker);
document.addEventListener('click',e=>{if(!e.target.closest('.language-picker'))closeLanguagePicker();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#languageMenu').hidden){closeLanguagePicker();$('#languageButton').focus();}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.language-picker'))closeLanguagePicker();});updateLanguagePicker();

function introLanguage(){const names={ar:'تواصل عبر ديسكورد',en:'Contact on Discord',fr:'Contact sur Discord',tr:'Discord üzerinden iletişim'};document.querySelectorAll('[data-intro-discord]').forEach(e=>e.textContent=names[lang]);}$('#language').addEventListener('change',introLanguage);introLanguage();

const fileCopy={ar:{title:'Files — ملفات السيرفرات',count:'3 منتجات متاحة للطلب',videoPreview:'معاينة بالفيديو',updated:'آخر تحديث',rtTitle:'ملفات ريسبكت كاملة',rtDescription:'الملفات كاملة ومحدثة',mtTitle:'ملفات MT كاملة',mtDescription:'للطلب، افتح تذكرة عبر ديسكورد.',respectArenaTitle:'Respect Arena Files',respectArenaDescription:'ملفات Respect Arena',order:'افتح تذكرة للطلب ↗',note:'يفتح الزر سيرفر ديسكورد. افتح تذكرة واذكر اسم الملفات لإتمام الطلب.',browse:'عرض الملفات ↙'},en:{title:'Files — Server packages',count:'3 products to order',videoPreview:'Video preview',updated:'Latest update',rtTitle:'Complete Respect files',rtDescription:'Complete and updated files',mtTitle:'Complete MT files',mtDescription:'Open a Discord ticket to order.',respectArenaTitle:'Respect Arena Files',respectArenaDescription:'Respect Arena files',order:'Open a ticket to order ↗',note:'The button opens the Discord server. Open a ticket and specify your package to place an order.',browse:'Browse files ↙'},fr:{title:'Files — Packs serveur',count:'3 produits à commander',videoPreview:'Aperçu vidéo',updated:'Dernière mise à jour',rtTitle:'Fichiers Respect complets',rtDescription:'Fichiers complets et à jour',mtTitle:'Fichiers MT complets',mtDescription:'Ouvrez un ticket Discord pour commander.',respectArenaTitle:'Fichiers Respect Arena',respectArenaDescription:'Fichiers Respect Arena',order:'Commander via un ticket ↗',note:'Le bouton ouvre le serveur Discord. Ouvrez un ticket et précisez le pack souhaité.',browse:'Voir les fichiers ↙'},tr:{title:'Files — Sunucu paketleri',count:'Sipariş için 3 ürün',videoPreview:'Video önizleme',updated:'Son güncelleme',rtTitle:'Tam Respect dosyaları',rtDescription:'Eksiksiz ve güncel dosyalar',mtTitle:'Tam MT dosyaları',mtDescription:'Sipariş için Discord bileti açın.',respectArenaTitle:'Respect Arena Files',respectArenaDescription:'Respect Arena dosyaları',order:'Sipariş için bilet aç ↗',note:'Düğme Discord sunucusunu açar. Bir bilet açıp istediğiniz paketi belirtin.',browse:'Dosyaları görüntüle ↙'}};function renderFiles(){document.querySelectorAll('[data-files-text]').forEach(e=>e.textContent=fileCopy[lang][e.dataset.filesText]);}$('#language').addEventListener('change',renderFiles);renderFiles();

let previewPack='RT',previewIndex=0,previewCount=26,previewTrigger=null;
function showPreview(){ $('#previewImage').src='assets/previews/'+previewPack+'/'+previewIndex+'.jpg';$('#previewTitle').textContent=previewPack==='RT'?'RESPECT / RT':previewPack==='MT'?'MT':'RESPECT ARENA';$('#previewCounter').textContent=(previewIndex+1)+' / '+previewCount;}
for(const gallery of document.querySelectorAll('.product-gallery')){let selected=0;const cover=gallery.querySelector('.gallery-cover');gallery.querySelectorAll('[data-image]').forEach(button=>{button.onclick=()=>{selected=Number(button.dataset.image);cover.querySelector('img').src='assets/previews/'+gallery.dataset.pack+'/'+selected+'.jpg';gallery.querySelectorAll('[data-image]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));};});cover.onclick=()=>{previewPack=gallery.dataset.pack;previewCount=Number(gallery.dataset.count);previewIndex=selected;previewTrigger=cover;showPreview();$('#previewDialog').showModal();};}
if($('#previewDialog')){$('#previewPrevious').onclick=()=>{previewIndex=(previewIndex-1+previewCount)%previewCount;showPreview();};$('#previewNext').onclick=()=>{previewIndex=(previewIndex+1)%previewCount;showPreview();};$('#previewClose').onclick=()=>$('#previewDialog').close();$('#previewDialog').addEventListener('close',()=>previewTrigger?.focus());$('#previewDialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();$('#previewPrevious').click();}if(e.key==='ArrowRight'){e.preventDefault();$('#previewNext').click();}});$('#previewDialog').addEventListener('click',e=>{if(e.target===$('#previewDialog'))$('#previewDialog').close();});}

const carsCopy={ar:{title:'Cars — السيارات',label:'قسم السيارات',browse:'عرض قسم السيارات ↙',emptyTitle:'السيارات تُضاف قريبًا',emptyDescription:'ستظهر السيارات المتاحة هنا مع الصور والأسعار.'},en:{title:'Cars — Vehicles',label:'Vehicle collection',browse:'Browse cars ↙',emptyTitle:'Cars coming soon',emptyDescription:'Available cars will appear here with photos and prices.'},fr:{title:'Cars — Véhicules',label:'Collection de véhicules',browse:'Voir les véhicules ↙',emptyTitle:'Véhicules à venir',emptyDescription:'Les véhicules disponibles seront présentés ici avec photos et prix.'},tr:{title:'Cars — Araçlar',label:'Araç koleksiyonu',browse:'Araçları görüntüle ↙',emptyTitle:'Araçlar yakında eklenecek',emptyDescription:'Mevcut araçlar fotoğraf ve fiyatlarıyla burada gösterilecek.'}};function renderCars(){document.querySelectorAll('[data-cars-text]').forEach(e=>e.textContent=carsCopy[lang][e.dataset.carsText]);}$('#language').addEventListener('change',renderCars);renderCars();

const emsCopy={ar:{title:'باك مركبات الإسعاف',description:'للطلب، افتح تذكرة عبر ديسكورد.'},en:{title:'EMS vehicle pack',description:'Open a Discord ticket to order.'},fr:{title:'Pack de véhicules de secours',description:'Ouvrez un ticket Discord pour commander.'},tr:{title:'EMS araç paketi',description:'Sipariş için Discord bileti açın.'}};function renderEMS(){document.querySelectorAll('[data-ems-text]').forEach(e=>e.textContent=emsCopy[lang][e.dataset.emsText]);}$('#language').addEventListener('change',renderEMS);renderEMS();

const vipCopy={ar:{title:'باك سيارات VIP',description:'للطلب، افتح تذكرة عبر ديسكورد.'},en:{title:'VIP vehicle pack',description:'Open a Discord ticket to order.'},fr:{title:'Pack de véhicules VIP',description:'Ouvrez un ticket Discord pour commander.'},tr:{title:'VIP araç paketi',description:'Sipariş için Discord bileti açın.'}};function renderVIP(){document.querySelectorAll('[data-vip-text]').forEach(e=>e.textContent=vipCopy[lang][e.dataset.vipText]);}$('#language').addEventListener('change',renderVIP);renderVIP();

const policeCopy={ar:{title:'باك مركبات الشرطة',description:'للطلب، افتح تذكرة عبر ديسكورد.',video:'▶ مشاهدة فيديو المعاينة'},en:{title:'Police vehicle pack',description:'Open a Discord ticket to order.',video:'▶ Watch video preview'},fr:{title:'Pack de véhicules de police',description:'Ouvrez un ticket Discord pour commander.',video:'▶ Voir la vidéo'},tr:{title:'Polis araç paketi',description:'Sipariş için Discord bileti açın.',video:'▶ Önizleme videosunu izle'}};function renderPolice(){document.querySelectorAll('[data-police-text]').forEach(e=>e.textContent=policeCopy[lang][e.dataset.policeText]);}$('#language').addEventListener('change',renderPolice);renderPolice();

function renderCarFive(){document.querySelectorAll('[data-car-five-title]').forEach(e=>e.textContent={ar:'باك سيارات',en:'Vehicle pack',fr:'Pack de véhicules',tr:'Araç paketi'}[lang]);}$('#language').addEventListener('change',renderCarFive);renderCarFive();

function categoryLanguage(){document.querySelectorAll('[data-category-home]').forEach(e=>e.textContent={ar:'الرئيسية',en:'Home',fr:'Accueil',tr:'Ana sayfa'}[lang]);}$('#language').addEventListener('change',categoryLanguage);categoryLanguage();

const pvpCopy={ar:{browse:'عرض قسم PVP ↙',description:'منتجات وموارد PVP.',label:'قسم PVP',emptyTitle:'منتجات PVP تُضاف قريبًا',emptyDescription:'ستظهر المنتجات هنا مع الصور والأسعار.'},en:{browse:'Browse PVP ↙',description:'PVP products and resources.',label:'PVP collection',emptyTitle:'PVP products coming soon',emptyDescription:'Products will appear here with images and prices.'},fr:{browse:'Voir PVP ↙',description:'Produits et ressources PVP.',label:'Collection PVP',emptyTitle:'Produits PVP à venir',emptyDescription:'Les produits seront présentés ici avec photos et prix.'},tr:{browse:'PVP bölümünü görüntüle ↙',description:'PVP ürünleri ve kaynakları.',label:'PVP koleksiyonu',emptyTitle:'PVP ürünleri yakında',emptyDescription:'Ürünler görselleri ve fiyatlarıyla burada gösterilecek.'}};function renderPVP(){document.querySelectorAll('[data-pvp-text]').forEach(e=>e.textContent=pvpCopy[lang][e.dataset.pvpText]);}$('#language').addEventListener('change',renderPVP);renderPVP();

let discordCounts=null;const memberWords={ar:['أعضاء ديسكورد','متصل','عدد تقريبي من ديسكورد، يتحدث كل دقيقة','العدد غير متاح حاليًا','آخر عدد متاح؛ تعذر التحديث'],en:['Discord members','online','Approximate Discord counts, refreshed every minute','Count currently unavailable','Last available count; refresh failed'],fr:['Membres Discord','en ligne','Nombre approximatif, actualisé chaque minute','Nombre indisponible','Dernier nombre disponible'],tr:['Discord üyeleri','çevrimiçi','Yaklaşık sayı, her dakika güncellenir','Sayı şu an mevcut değil','Son mevcut sayı']};function renderMembers(){const t=memberWords[lang];document.querySelectorAll('[data-members-label]').forEach(e=>e.textContent=t[0]);document.querySelectorAll('[data-online-label]').forEach(e=>e.textContent=t[1]);document.querySelectorAll('[data-members-total]').forEach(e=>e.textContent=discordCounts?new Intl.NumberFormat(lang).format(discordCounts.members):'—');document.querySelectorAll('[data-members-online]').forEach(e=>e.textContent=discordCounts?new Intl.NumberFormat(lang).format(discordCounts.online):'—');document.querySelectorAll('.discord-members').forEach(e=>{e.title=t[discordCounts?(discordCounts.stale?4:2):3];e.classList.toggle('members-stale',Boolean(discordCounts?.stale));});}async function refreshMembers(){try{discordCounts=await api('/api/members');}catch{if(discordCounts)discordCounts.stale=true;}renderMembers();}$('#language').addEventListener('change',renderMembers);renderMembers();refreshMembers();setInterval(refreshMembers,60000);

for(const link of document.querySelectorAll('header nav a')){const target=link.getAttribute('href');if(target===location.pathname.split('/').pop()||(location.pathname==='/'&&target==='/#resources'))link.setAttribute('aria-current','page');}

const featuredCatalog=[];
let featuredSelection=[...featuredCatalog];
async function loadFeaturedCatalog(){
 if(!$('#featuredProducts'))return;
 try{
  const [catalogResponse,liveResponse]=await Promise.all([
   fetch('/product-videos.json',{cache:'force-cache'}),
   fetch('/api/catalog',{cache:'no-store'}).catch(()=>null)
  ]);
  if(!catalogResponse.ok)throw Error('Catalog unavailable');
  const catalog=await catalogResponse.json();
  const videoProducts=catalog.products||[];
  const live=liveResponse?.ok?await liveResponse.json():null;
  const liveProducts=Array.isArray(live?.products)?live.products:null;
  const fileImages={
   'file-rt':'assets/previews/RT/0.jpg',
   'file-mt':'assets/previews/MT/0.jpg',
   'file-respect-arena':'assets/previews/Respect-Arena/0.jpg'
  };
  const carImages={
   'car-ems':'assets/ems-vehicles.png',
   'car-vip':'assets/vip-vehicles.webp',
   'car-police':'assets/police-vehicles.jpg'
  };
  const sourceProducts=liveProducts?.length?liveProducts:[
   ...videoProducts.filter(p=>['maps','cars','scripts','pvp'].includes(p.category)),
   {id:'file-rt',name:'ملفات ريسبكت كاملة',category:'files',price:25,page:'files.html'},
   {id:'file-mt',name:'ملفات MT كاملة',category:'files',price:15,page:'files.html'},
   {id:'file-respect-arena',name:'Respect Arena Files',category:'files',price:15,page:'files.html'}
  ];
  const allProducts=sourceProducts.filter(p=>['maps','cars','scripts','files','pvp'].includes(String(p.category||'').toLowerCase())).map(product=>{
   const category=String(product.category||'').toLowerCase();
   const video=videoProducts.find(item=>String(item.id)===String(product.id));
   return {
    name:product.name||video?.name||String(product.id),
    en:product.name||video?.name||String(product.id),
    price:product.price??video?.price,
    image:video?.poster||fileImages[product.id]||carImages[product.id]||'assets/logo.webp',
    page:product.page||category+'.html',
    type:category.toUpperCase(),
    category,
    id:product.id
   };
  });
  const categories=[...new Set(allProducts.map(product=>product.category))];
  for(let i=categories.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [categories[i],categories[j]]=[categories[j],categories[i]];
  }
  const selected=[];
  for(const category of categories){
   const choices=allProducts.filter(product=>product.category===category&&!selected.includes(product));
   if(choices.length){selected.push(choices[Math.floor(Math.random()*choices.length)]);}
   if(selected.length===3)break;
  }
  if(selected.length<3){
   const remaining=allProducts.filter(product=>!selected.includes(product));
   for(let i=remaining.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[remaining[i],remaining[j]]=[remaining[j],remaining[i]];}
   selected.push(...remaining.slice(0,3-selected.length));
  }
  featuredSelection=selected;
 }catch(error){featuredSelection=[...featuredCatalog];}
 renderFeatured();
}
function renderFeatured(){
 if(!$('#featuredProducts'))return;
 const words={ar:['مختارات من المتجر','تصفّح جميع الأقسام ↗','عرض المنتج ↗'],en:['Store highlights','Browse all categories ↗','View product ↗'],fr:['Sélection de la boutique','Voir toutes les catégories ↗','Voir le produit ↗'],tr:['Mağaza seçkisi','Tüm kategorilere göz at ↗','Ürünü görüntüle ↗']}[lang]||['مختارات من المتجر','تصفّح جميع الأقسام ↗','عرض المنتج ↗'];
 $('[data-featured-title]').textContent=words[0];
 $('[data-featured-all]').textContent=words[1];
 $('[data-featured-all]').href='/#resources';
 const grid=$('#featuredProducts');
 grid.replaceChildren();
 for(const product of featuredSelection){
  const card=document.createElement('article');card.className='featured-product';
  const media=document.createElement('div');media.className='featured-media';
  const mediaLink=document.createElement('a');mediaLink.href=product.page+(product.id?'#product-'+product.id:'');mediaLink.setAttribute('aria-label',words[2]+' '+product.name);
  const img=document.createElement('img');img.src=product.image||'assets/logo.webp';img.alt=lang==='ar'?product.name:product.en;img.loading='lazy';img.decoding='async';img.onerror=()=>{img.onerror=null;img.src='assets/logo.webp';};mediaLink.append(img);media.append(mediaLink);
  const body=document.createElement('div');body.className='featured-content';
  const tag=document.createElement('small');tag.textContent=product.type;
  const title=document.createElement('h3');title.textContent=lang==='ar'?product.name:product.en;
  const bottom=document.createElement('div');bottom.className='featured-bottom';
  const price=document.createElement('strong');price.textContent=product.price==null?'—':'$'+product.price;
  const link=document.createElement('a');link.href=mediaLink.href;link.textContent=words[2];
  bottom.append(price,link);body.append(tag,title,bottom);card.append(media,body);grid.append(card);
 }
}
$('#language').addEventListener('change',renderFeatured);
loadFeaturedCatalog();

const noxProductAdminScript=document.createElement('script');noxProductAdminScript.src='/product-admin.js';noxProductAdminScript.defer=true;document.head.append(noxProductAdminScript);
const noxCategoryAdminScript=document.createElement('script');noxCategoryAdminScript.src='/category-admin.js';noxCategoryAdminScript.defer=true;document.head.append(noxCategoryAdminScript);


// Live storefront metrics and quality-of-life navigation.
const homeMetricWords={
 ar:{products:'منتج',previews:'معاينة فيديو',sections:'أقسام',access:'تصفح المتجر',description:'اكتشف خرائط ومركبات وسكربتات وملفات FiveM — معاينات واضحة وتصفح أسرع.',browse:'اكتشف المتجر',contact:'تواصل عبر ديسكورد'},
 en:{products:'products',previews:'video previews',sections:'categories',access:'store access',description:'Explore FiveM maps, vehicles, scripts and files with clear previews and faster browsing.',browse:'Explore the store',contact:'Contact on Discord'},
 fr:{products:'produits',previews:'aperçus vidéo',sections:'catégories',access:'accès boutique',description:'Découvrez maps, véhicules, scripts et fichiers FiveM avec des aperçus et une navigation rapide.',browse:'Explorer la boutique',contact:'Contacter sur Discord'},
 tr:{products:'ürün',previews:'video önizlemesi',sections:'kategori',access:'mağazaya erişim',description:'FiveM haritalarını, araçlarını, scriptlerini ve dosyalarını kolayca keşfet.',browse:'Mağazayı keşfet',contact:'Discord üzerinden iletişim'}
};
function renderHomeCopy(){
 const words=homeMetricWords[lang]||homeMetricWords.ar;
 const set=(selector,value)=>document.querySelectorAll(selector).forEach(node=>node.textContent=value);
 set('[data-home-description]',words.description);set('[data-home-browse]',words.browse);
 set('[data-intro-discord]',words.contact);set('[data-metric-products]',words.products);
 set('[data-metric-previews]',words.previews);set('[data-metric-sections]',words.sections);set('[data-metric-access]',words.access);
}
async function loadHomeMetrics(){
 if(!document.querySelector('.store-metrics'))return;
 try{
  const [catalogResponse,videoResponse]=await Promise.all([fetch('/api/catalog',{cache:'no-store'}),fetch('/product-videos.json',{cache:'no-cache'})]);
  const catalog=catalogResponse.ok?await catalogResponse.json():null;
  const videos=videoResponse.ok?await videoResponse.json():{products:[]};
  const products=catalog?.products?.length??((videos.products||[]).length+3);
  const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');
  if(total)total.textContent=products.toLocaleString(lang);
  if(previews)previews.textContent=(videos.products||[]).length.toLocaleString(lang);
 }catch(error){const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');if(total)total.textContent='—';if(previews)previews.textContent='—';}
}
renderHomeCopy();loadHomeMetrics();
$('#language').addEventListener('change',renderHomeCopy);

const backToTop=document.createElement('button');
backToTop.type='button';backToTop.className='nox-back-to-top';backToTop.setAttribute('aria-label','Back to top');backToTop.textContent='↑';
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
document.body.append(backToTop);
const updateBackToTop=()=>backToTop.classList.toggle('is-visible',window.scrollY>480);
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();

if('IntersectionObserver' in window){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 document.querySelectorAll('main>.section,main>.payment-section,main>.contact,main>.category-products-section,main>.cars-section,main>.pvp-section').forEach(section=>{section.classList.add('nox-reveal');revealObserver.observe(section);});
}
+product.price;
  const link=document.createElement('a');link.href=product.page+(product.id?'#product-'+product.id:'');link.textContent=words[2];
  bottom.append(price,link);content.append(tag,title,bottom);card.append(media,content);$('#featuredProducts').append(card);
 }
}
$('#language').addEventListener('change',renderFeatured);
loadFeaturedCatalog();

const noxProductAdminScript=document.createElement('script');noxProductAdminScript.src='/product-admin.js';noxProductAdminScript.defer=true;document.head.append(noxProductAdminScript);
const noxCategoryAdminScript=document.createElement('script');noxCategoryAdminScript.src='/category-admin.js';noxCategoryAdminScript.defer=true;document.head.append(noxCategoryAdminScript);


// Live storefront metrics and quality-of-life navigation.
const homeMetricWords={
 ar:{products:'منتج',previews:'معاينة فيديو',sections:'أقسام',access:'تصفح المتجر',description:'اكتشف خرائط ومركبات وسكربتات وملفات FiveM — معاينات واضحة وتصفح أسرع.',browse:'اكتشف المتجر',contact:'تواصل عبر ديسكورد'},
 en:{products:'products',previews:'video previews',sections:'categories',access:'store access',description:'Explore FiveM maps, vehicles, scripts and files with clear previews and faster browsing.',browse:'Explore the store',contact:'Contact on Discord'},
 fr:{products:'produits',previews:'aperçus vidéo',sections:'catégories',access:'accès boutique',description:'Découvrez maps, véhicules, scripts et fichiers FiveM avec des aperçus et une navigation rapide.',browse:'Explorer la boutique',contact:'Contacter sur Discord'},
 tr:{products:'ürün',previews:'video önizlemesi',sections:'kategori',access:'mağazaya erişim',description:'FiveM haritalarını, araçlarını, scriptlerini ve dosyalarını kolayca keşfet.',browse:'Mağazayı keşfet',contact:'Discord üzerinden iletişim'}
};
function renderHomeCopy(){
 const words=homeMetricWords[lang]||homeMetricWords.ar;
 const set=(selector,value)=>document.querySelectorAll(selector).forEach(node=>node.textContent=value);
 set('[data-home-description]',words.description);set('[data-home-browse]',words.browse);
 set('[data-intro-discord]',words.contact);set('[data-metric-products]',words.products);
 set('[data-metric-previews]',words.previews);set('[data-metric-sections]',words.sections);set('[data-metric-access]',words.access);
}
async function loadHomeMetrics(){
 if(!document.querySelector('.store-metrics'))return;
 try{
  const [catalogResponse,videoResponse]=await Promise.all([fetch('/api/catalog',{cache:'no-store'}),fetch('/product-videos.json',{cache:'no-cache'})]);
  const catalog=catalogResponse.ok?await catalogResponse.json():null;
  const videos=videoResponse.ok?await videoResponse.json():{products:[]};
  const products=catalog?.products?.length??((videos.products||[]).length+3);
  const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');
  if(total)total.textContent=products.toLocaleString(lang);
  if(previews)previews.textContent=(videos.products||[]).length.toLocaleString(lang);
 }catch(error){const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');if(total)total.textContent='—';if(previews)previews.textContent='—';}
}
renderHomeCopy();loadHomeMetrics();
$('#language').addEventListener('change',renderHomeCopy);

const backToTop=document.createElement('button');
backToTop.type='button';backToTop.className='nox-back-to-top';backToTop.setAttribute('aria-label','Back to top');backToTop.textContent='↑';
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
document.body.append(backToTop);
const updateBackToTop=()=>backToTop.classList.toggle('is-visible',window.scrollY>480);
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();

if('IntersectionObserver' in window){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 document.querySelectorAll('main>.section,main>.payment-section,main>.contact,main>.category-products-section,main>.cars-section,main>.pvp-section').forEach(section=>{section.classList.add('nox-reveal');revealObserver.observe(section);});
}
+product.price;
  const link=document.createElement('a');link.href=product.page+(product.id?'#product-'+product.id:'');link.textContent=words[2];
  bottom.append(price,link);content.append(tag,title,bottom);card.append(media,content);$('#featuredProducts').append(card);
 }
}
$('#language').addEventListener('change',renderFeatured);
loadFeaturedCatalog();

const noxProductAdminScript=document.createElement('script');noxProductAdminScript.src='/product-admin.js';noxProductAdminScript.defer=true;document.head.append(noxProductAdminScript);
const noxCategoryAdminScript=document.createElement('script');noxCategoryAdminScript.src='/category-admin.js';noxCategoryAdminScript.defer=true;document.head.append(noxCategoryAdminScript);


// Live storefront metrics and quality-of-life navigation.
const homeMetricWords={
 ar:{products:'منتج',previews:'معاينة فيديو',sections:'أقسام',access:'تصفح المتجر',description:'اكتشف خرائط ومركبات وسكربتات وملفات FiveM — معاينات واضحة وتصفح أسرع.',browse:'اكتشف المتجر',contact:'تواصل عبر ديسكورد'},
 en:{products:'products',previews:'video previews',sections:'categories',access:'store access',description:'Explore FiveM maps, vehicles, scripts and files with clear previews and faster browsing.',browse:'Explore the store',contact:'Contact on Discord'},
 fr:{products:'produits',previews:'aperçus vidéo',sections:'catégories',access:'accès boutique',description:'Découvrez maps, véhicules, scripts et fichiers FiveM avec des aperçus et une navigation rapide.',browse:'Explorer la boutique',contact:'Contacter sur Discord'},
 tr:{products:'ürün',previews:'video önizlemesi',sections:'kategori',access:'mağazaya erişim',description:'FiveM haritalarını, araçlarını, scriptlerini ve dosyalarını kolayca keşfet.',browse:'Mağazayı keşfet',contact:'Discord üzerinden iletişim'}
};
function renderHomeCopy(){
 const words=homeMetricWords[lang]||homeMetricWords.ar;
 const set=(selector,value)=>document.querySelectorAll(selector).forEach(node=>node.textContent=value);
 set('[data-home-description]',words.description);set('[data-home-browse]',words.browse);
 set('[data-intro-discord]',words.contact);set('[data-metric-products]',words.products);
 set('[data-metric-previews]',words.previews);set('[data-metric-sections]',words.sections);set('[data-metric-access]',words.access);
}
async function loadHomeMetrics(){
 if(!document.querySelector('.store-metrics'))return;
 try{
  const [catalogResponse,videoResponse]=await Promise.all([fetch('/api/catalog',{cache:'no-store'}),fetch('/product-videos.json',{cache:'no-cache'})]);
  const catalog=catalogResponse.ok?await catalogResponse.json():null;
  const videos=videoResponse.ok?await videoResponse.json():{products:[]};
  const products=catalog?.products?.length??((videos.products||[]).length+3);
  const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');
  if(total)total.textContent=products.toLocaleString(lang);
  if(previews)previews.textContent=(videos.products||[]).length.toLocaleString(lang);
 }catch(error){const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');if(total)total.textContent='—';if(previews)previews.textContent='—';}
}
renderHomeCopy();loadHomeMetrics();
$('#language').addEventListener('change',renderHomeCopy);

const backToTop=document.createElement('button');
backToTop.type='button';backToTop.className='nox-back-to-top';backToTop.setAttribute('aria-label','Back to top');backToTop.textContent='↑';
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
document.body.append(backToTop);
const updateBackToTop=()=>backToTop.classList.toggle('is-visible',window.scrollY>480);
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();

if('IntersectionObserver' in window){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 document.querySelectorAll('main>.section,main>.payment-section,main>.contact,main>.category-products-section,main>.cars-section,main>.pvp-section').forEach(section=>{section.classList.add('nox-reveal');revealObserver.observe(section);});
}
+product.price;
  const link=document.createElement('a');link.href=product.page+(product.id?'#product-'+product.id:'');link.textContent=words[2];
  bottom.append(price,link);content.append(tag,title,bottom);card.append(media,content);$('#featuredProducts').append(card);
 }
}
$('#language').addEventListener('change',renderFeatured);
loadFeaturedCatalog();

const noxProductAdminScript=document.createElement('script');noxProductAdminScript.src='/product-admin.js';noxProductAdminScript.defer=true;document.head.append(noxProductAdminScript);
const noxCategoryAdminScript=document.createElement('script');noxCategoryAdminScript.src='/category-admin.js';noxCategoryAdminScript.defer=true;document.head.append(noxCategoryAdminScript);


// Live storefront metrics and quality-of-life navigation.
const homeMetricWords={
 ar:{products:'منتج',previews:'معاينة فيديو',sections:'أقسام',access:'تصفح المتجر',description:'اكتشف خرائط ومركبات وسكربتات وملفات FiveM — معاينات واضحة وتصفح أسرع.',browse:'اكتشف المتجر',contact:'تواصل عبر ديسكورد'},
 en:{products:'products',previews:'video previews',sections:'categories',access:'store access',description:'Explore FiveM maps, vehicles, scripts and files with clear previews and faster browsing.',browse:'Explore the store',contact:'Contact on Discord'},
 fr:{products:'produits',previews:'aperçus vidéo',sections:'catégories',access:'accès boutique',description:'Découvrez maps, véhicules, scripts et fichiers FiveM avec des aperçus et une navigation rapide.',browse:'Explorer la boutique',contact:'Contacter sur Discord'},
 tr:{products:'ürün',previews:'video önizlemesi',sections:'kategori',access:'mağazaya erişim',description:'FiveM haritalarını, araçlarını, scriptlerini ve dosyalarını kolayca keşfet.',browse:'Mağazayı keşfet',contact:'Discord üzerinden iletişim'}
};
function renderHomeCopy(){
 const words=homeMetricWords[lang]||homeMetricWords.ar;
 const set=(selector,value)=>document.querySelectorAll(selector).forEach(node=>node.textContent=value);
 set('[data-home-description]',words.description);set('[data-home-browse]',words.browse);
 set('[data-intro-discord]',words.contact);set('[data-metric-products]',words.products);
 set('[data-metric-previews]',words.previews);set('[data-metric-sections]',words.sections);set('[data-metric-access]',words.access);
}
async function loadHomeMetrics(){
 if(!document.querySelector('.store-metrics'))return;
 try{
  const [catalogResponse,videoResponse]=await Promise.all([fetch('/api/catalog',{cache:'no-store'}),fetch('/product-videos.json',{cache:'no-cache'})]);
  const catalog=catalogResponse.ok?await catalogResponse.json():null;
  const videos=videoResponse.ok?await videoResponse.json():{products:[]};
  const products=catalog?.products?.length??((videos.products||[]).length+3);
  const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');
  if(total)total.textContent=products.toLocaleString(lang);
  if(previews)previews.textContent=(videos.products||[]).length.toLocaleString(lang);
 }catch(error){const total=document.querySelector('[data-store-total]'),previews=document.querySelector('[data-store-previews]');if(total)total.textContent='—';if(previews)previews.textContent='—';}
}
renderHomeCopy();loadHomeMetrics();
$('#language').addEventListener('change',renderHomeCopy);

const backToTop=document.createElement('button');
backToTop.type='button';backToTop.className='nox-back-to-top';backToTop.setAttribute('aria-label','Back to top');backToTop.textContent='↑';
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
document.body.append(backToTop);
const updateBackToTop=()=>backToTop.classList.toggle('is-visible',window.scrollY>480);
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();

if('IntersectionObserver' in window){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 document.querySelectorAll('main>.section,main>.payment-section,main>.contact,main>.category-products-section,main>.cars-section,main>.pvp-section').forEach(section=>{section.classList.add('nox-reveal');revealObserver.observe(section);});
}
