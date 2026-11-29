const menuButton=document.querySelector('#menuButton');
const menuPanel=document.querySelector('#menuPanel');
const backdrop=document.querySelector('#modalBackdrop');
const modalContent=document.querySelector('#modalContent');
const modalClose=document.querySelector('#modalClose');
let previousFocus=null,mapInstance=null;
window.addEventListener('load',()=>{setTimeout(()=>document.querySelector('#pageLoader')?.classList.add('is-hidden'),220)});
function closeMenu(){menuPanel.hidden=true;menuButton.setAttribute('aria-expanded','false')}
function initContactCard(){
 const feedback=document.querySelector('#contactFeedback'),url=window.location.href;
 document.querySelector('#shareWebsite')?.addEventListener('click',async()=>{
  if(navigator.share){try{await navigator.share({title:'YASIR — Beyond the Feed',text:'Explore my travel journal and Instagram feed.',url})}catch(e){if(e.name!=='AbortError')feedback.textContent='Sharing is unavailable on this device.'}}
  else{try{await navigator.clipboard.writeText(url);feedback.textContent='Website link copied — ready to share.'}catch{feedback.textContent='Copy the website address from your browser.'}}
 });
 document.querySelector('#copyWebsite')?.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(url);feedback.textContent='Website link copied to clipboard.'}
  catch{feedback.textContent='Copy the website address from your browser.'}
 });
}
function initMap(){
 const el=document.querySelector('#travelMap');if(!el||!window.L||mapInstance)return;
 mapInstance=L.map(el,{scrollWheelZoom:false}).setView([22.7,72.5],6);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; OpenStreetMap contributors'}).addTo(mapInstance);
 [['Vapi',20.371,72.904],['Daman',20.397,72.833],['Silvassa',20.276,73.008],['Jawhar',19.912,73.227],['Saputara',20.575,73.748],['Statue of Unity',21.838,73.719],['Delhi',28.614,77.209]].forEach(([n,lat,lng])=>L.marker([lat,lng]).addTo(mapInstance).bindPopup(n));
}
function openPanel(name){
 const t=document.querySelector(`#${name}-template`);if(!t)return;
 previousFocus=document.activeElement;closeMenu();modalContent.replaceChildren(t.content.cloneNode(true));backdrop.hidden=false;document.body.style.overflow='hidden';modalClose.focus();
 if(name==='map')setTimeout(initMap,80);if(name==='contactcard')initContactCard();if(name==='moon')initMoonRoom();
}
function closePanel(){backdrop.hidden=true;document.body.style.overflow='';modalContent.replaceChildren();if(mapInstance){mapInstance.remove();mapInstance=null}previousFocus?.focus()}
menuButton.addEventListener('click',()=>{const opening=menuPanel.hidden;menuPanel.hidden=!opening;menuButton.setAttribute('aria-expanded',String(opening))});
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
modalClose.addEventListener('click',closePanel);
backdrop.addEventListener('click',e=>{if(e.target===backdrop)closePanel()});
document.addEventListener('click',e=>{if(!menuPanel.hidden&&!e.target.closest('.menu-wrap'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!document.querySelector('#moonLightbox')?.hidden)closeMoonLightbox();else if(!backdrop.hidden)closePanel();else closeMenu()}\n if(!document.querySelector('#moonLightbox')?.hidden && e.key==='ArrowRight')moveMoonLightbox(1);\n if(!document.querySelector('#moonLightbox')?.hidden && e.key==='ArrowLeft')moveMoonLightbox(-1);});


// Moon Room: phase calculation is local and updates from the visitor's current date.
const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
let moonItems = [], moonVisible = [], moonLightboxIndex = 0;

function lunarState(date = new Date()) {
 const days = (date.getTime() - KNOWN_NEW_MOON) / 86400000;
 const age = ((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
 const fraction = age / SYNODIC_MONTH;
 const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;
 let phase;
 if (age < 1.1 || age >= 28.4) phase = 'New Moon';
 else if (age < 6.4) phase = 'Waxing Crescent';
 else if (age < 8.1) phase = 'First Quarter';
 else if (age < 13.8) phase = 'Waxing Gibbous';
 else if (age < 15.8) phase = 'Full Moon';
 else if (age < 21.4) phase = 'Waning Gibbous';
 else if (age < 23.2) phase = 'Last Quarter';
 else phase = 'Waning Crescent';
 const nextFullDays = ((14.765 - age + SYNODIC_MONTH) % SYNODIC_MONTH);
 const nextFull = new Date(date.getTime() + nextFullDays * 86400000);
 return {age, illumination, phase, nextFull};
}
function updateMoonDisplay() {
 const s = lunarState();
 const phase = document.querySelector('#moonPhase');
 if (!phase) return;
 phase.textContent = s.phase;
 document.querySelector('#moonIllumination').textContent = `${Math.round(s.illumination * 100)}%`;
 document.querySelector('#moonAge').textContent = `${s.age.toFixed(1)} days`;
 document.querySelector('#nextFullMoon').textContent = s.nextFull.toLocaleDateString(undefined,{day:'numeric',month:'short'});
 const disc = document.querySelector('#moonDisc');
 if (disc) {
   const waxing = s.age < SYNODIC_MONTH / 2;
   const amount = Math.abs(0.5 - s.illumination) * 2;
   const shadow = Math.max(0, Math.min(100, (1 - s.illumination) * 100));
   disc.style.background = `linear-gradient(${waxing ? '90deg' : '270deg'}, #292d38 0 ${shadow}%, #e6e4d9 ${shadow}% 100%)`;
   disc.style.boxShadow = '0 0 32px #d8d5c544,inset -10px -5px 20px #77766b55';
   disc.title = `${s.phase}, ${Math.round(s.illumination*100)}% illuminated`;
 }
}
function renderMoonGallery() {
 const gallery = document.querySelector('#moonGallery');
 if (!gallery) return;
 const search = (document.querySelector('#moonSearch')?.value || '').toLowerCase();
 const filter = document.querySelector('#moonFilter')?.value || 'all';
 moonVisible = moonItems.filter(item => {
   const haystack = `${item.title||''} ${item.date||''} ${item.location||''} ${item.phase||''}`.toLowerCase();
   return haystack.includes(search) && (filter === 'all' || (item.phase||'').toLowerCase().includes(filter));
 });
 document.querySelector('#moonPhotoCount').textContent = `${moonItems.length} PHOTOGRAPH${moonItems.length===1?'':'S'}`;
 if (!moonVisible.length) {
   gallery.innerHTML = `<div class="moon-empty">${moonItems.length ? 'No photographs match this filter.' : 'Your lunar archive is ready for your photographs. Add image files to <code>moon-archive/</code> and list them in <code>moon-photos.json</code>.'}</div>`;
   return;
 }
 gallery.innerHTML = moonVisible.map((item,index) => `
   <button class="moon-card" type="button" data-moon-index="${index}" aria-label="Open ${escapeMoonText(item.title||'Moon photograph')}">
     <img src="${escapeMoonAttr(item.src)}" alt="${escapeMoonAttr(item.title||'Moon photograph')}" loading="lazy">
     <span>${escapeMoonText(item.date||'MOON ARCHIVE')}${item.location?' · '+escapeMoonText(item.location):''}</span>
   </button>`).join('');
 gallery.querySelectorAll('[data-moon-index]').forEach(button => button.addEventListener('click',()=>openMoonLightbox(Number(button.dataset.moonIndex))));
}
function escapeMoonText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function escapeMoonAttr(value){return escapeMoonText(value);}
async function loadMoonGallery() {
 try {
   const response = await fetch('moon-photos.json',{cache:'no-store'});
   if (!response.ok) throw new Error('No moon photo manifest');
   const data = await response.json();
   moonItems = Array.isArray(data.photos) ? data.photos.filter(p=>p && typeof p.src==='string') : [];
 } catch { moonItems = []; }
 renderMoonGallery();
}
function openMoonLightbox(index) {
 moonLightboxIndex = index;
 const item = moonVisible[index];
 if (!item) return;
 const box = document.querySelector('#moonLightbox');
 document.querySelector('#moonLightboxImage').src = item.src;
 document.querySelector('#moonLightboxImage').alt = item.title || 'Moon photograph';
 const details = [item.title,item.date,item.location,item.camera,item.lens,item.settings].filter(Boolean);
 document.querySelector('#moonLightboxCaption').textContent = details.join(' · ');
 box.hidden = false;
}
function closeMoonLightbox(){document.querySelector('#moonLightbox').hidden=true}
function moveMoonLightbox(direction){if(!moonVisible.length)return;moonLightboxIndex=(moonLightboxIndex+direction+moonVisible.length)%moonVisible.length;openMoonLightbox(moonLightboxIndex)}
function initMoonRoom(){
 updateMoonDisplay();
 loadMoonGallery();
 document.querySelector('#moonSearch')?.addEventListener('input',renderMoonGallery);
 document.querySelector('#moonFilter')?.addEventListener('change',renderMoonGallery);
 document.querySelector('#moonLightboxClose')?.addEventListener('click',closeMoonLightbox);
 document.querySelector('#moonLightboxPrev')?.addEventListener('click',()=>moveMoonLightbox(-1));
 document.querySelector('#moonLightboxNext')?.addEventListener('click',()=>moveMoonLightbox(1));
 document.querySelector('#moonLightbox')?.addEventListener('click',e=>{if(e.target.id==='moonLightbox')closeMoonLightbox()});
}
