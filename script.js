const exploreButton = document.querySelector('#exploreButton');
const mobileExploreButton = document.querySelector('#mobileExploreButton');
const exploreOverlay = document.querySelector('#exploreOverlay');
const closeExploreButton = document.querySelector('#closeExploreButton');
const backdrop = document.querySelector('#modalBackdrop');
const modalContent = document.querySelector('#modalContent');
const modalClose = document.querySelector('#modalClose');
let previousFocus = null;
let explorePreviousFocus = null;
let lightboxPreviousFocus = null;

function hidePageLoader() {
  document.querySelector('#pageLoader')?.classList.add('is-hidden');
}
const yearNode = document.querySelector('#currentYear');
if (yearNode) yearNode.textContent = String(new Date().getFullYear());
// Handle both normal loading and scripts executed after the load event.
if (document.readyState === 'complete') hidePageLoader();
else window.addEventListener('load', hidePageLoader, { once: true });
window.setTimeout(hidePageLoader, 3500);

function focusableElements(container) {
  return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
}
function trapFocus(event, container) {
  if (event.key !== 'Tab') return;
  const items = focusableElements(container);
  if (!items.length) { event.preventDefault(); return; }
  const first = items[0], last = items[items.length - 1];
  if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
    event.preventDefault(); last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
    event.preventDefault(); first.focus();
  }
}
function closeExplore(restoreFocus = true) {
  if (exploreOverlay.hidden) return;
  exploreOverlay.hidden = true;
  document.body.style.overflow = '';
  exploreButton?.setAttribute('aria-expanded', 'false');
  mobileExploreButton?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) explorePreviousFocus?.focus();
}
function openExplore() {
  explorePreviousFocus = document.activeElement;
  exploreOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  exploreButton?.setAttribute('aria-expanded', 'true');
  mobileExploreButton?.setAttribute('aria-expanded', 'true');
  closeExploreButton?.focus();
}
function setActiveNavigation(key = 'home') {
  document.querySelectorAll('[data-nav-key]').forEach(el => {
    const active = el.dataset.navKey === key;
    el.classList.toggle('is-active', active);
    if (el.matches('button')) {
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }
  });
}
function goHome() {
  closeExplore(false);
  closePanel(false);
  setActiveNavigation('home');
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const homeTarget = window.matchMedia('(max-width: 760px)').matches
    ? document.querySelector('.mobile-dock [data-home]')
    : document.querySelector('.desktop-nav [data-home]');
  homeTarget?.focus();
}
function initContactCard() {
  const feedback = document.querySelector('#contactFeedback');
  const url = window.location.href;
  document.querySelector('#shareWebsite')?.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'YASIR — Personal Journal', text: 'Explore my travel journal and photographs.', url }); }
      catch (e) { if (e.name !== 'AbortError' && feedback) feedback.textContent = 'Sharing is unavailable on this device.'; }
    } else {
      try { await navigator.clipboard.writeText(url); if (feedback) feedback.textContent = 'Website link copied — ready to share.'; }
      catch { if (feedback) feedback.textContent = 'Copy the website address from your browser.'; }
    }
  });
  document.querySelector('#copyWebsite')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); if (feedback) feedback.textContent = 'Website link copied to clipboard.'; }
    catch { if (feedback) feedback.textContent = 'Copy the website address from your browser.'; }
  });
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
function validInstagramPostUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (url.hostname === 'instagram.com' || url.hostname === 'www.instagram.com') &&
      /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?/.test(url.pathname);
  } catch { return false; }
}
function showJournalPlace(place) {
  const panel = document.querySelector('#journalPlaceDetail');
  if (!panel || !place) return;
  const posts = Array.isArray(place.posts) ? place.posts.filter(post => post && validInstagramPostUrl(post.url)) : [];
  const postMarkup = posts.length
    ? `<div class="journal-post-grid">${posts.map(post => {
        const image = post.image
          ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.caption || place.name)}" loading="lazy" decoding="async">`
          : `<div class="journal-post-no-image">INSTAGRAM POST</div>`;
        return `<a class="journal-post-card" href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer">${image}<span>${escapeHtml(post.caption || 'View Instagram post')} ↗</span></a>`;
      }).join('')}</div>`
    : `<div class="journal-post-empty"><span>MORE FROM THIS PLACE</span><p>Instagram photographs and post links for ${escapeHtml(place.name)} will appear here.</p></div>`;
  panel.innerHTML = `<button class="journal-back" type="button" id="journalBack">← ALL PLACES</button><span class="section-kicker">JOURNAL / ${escapeHtml(place.region || 'INDIA').toUpperCase()}</span><h3>${escapeHtml(place.name)}.</h3><p class="journal-place-location">${escapeHtml(place.region || '')}</p>${postMarkup}`;
  panel.querySelectorAll('.journal-post-card img').forEach(image => image.addEventListener('error', () => {
    const fallback = document.createElement('div');
    fallback.className = 'journal-post-no-image';
    fallback.textContent = 'INSTAGRAM POST';
    image.replaceWith(fallback);
  }, { once: true }));
  panel.hidden = false;
  panel.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  panel.querySelector('#journalBack')?.addEventListener('click',()=>{
    panel.hidden=true;
    document.querySelector('#journalPlaceList')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  });
}
async function initJournal() {
  const list=document.querySelector('#journalPlaceList');
  if(!list)return;
  try {
    const response=await fetch('./journal-locations.json');
    if(!response.ok)throw new Error('Could not load journal locations');
    const data=await response.json();
    const places=Array.isArray(data.locations)?data.locations.filter(p=>p&&typeof p.name==='string'&&typeof p.id==='string'):[];
    if(!places.length){list.innerHTML='<p class="journal-loading">No places have been added yet.</p>';return;}
    list.innerHTML=places.map((p,i)=>
      `<button class="journal-place-row" type="button" data-journal-place="${escapeHtml(p.id)}"><span class="journal-place-number">${String(i+1).padStart(2,'0')}</span><span class="journal-place-name">${escapeHtml(p.name)}</span><span class="journal-place-region">${escapeHtml(p.region||'')}</span><span class="journal-place-arrow" aria-hidden="true">↗</span></button>`
    ).join('');
    list.querySelectorAll('[data-journal-place]').forEach(button=>button.addEventListener('click',()=>{
      showJournalPlace(places.find(p=>p.id===button.dataset.journalPlace));
    }));
  } catch {
    list.innerHTML='<p class="journal-loading" role="status">The Journal could not load. Please check your connection and try again.</p>';
  }
}
function openPanel(name) {
  const template = document.querySelector(`#${name}-template`);
  if (!template) return;
  const cameFromExplore = exploreOverlay && !exploreOverlay.hidden;
  previousFocus = cameFromExplore
    ? (window.matchMedia('(max-width: 760px)').matches ? mobileExploreButton : exploreButton)
    : document.activeElement;
  closeExplore(false);
  modalContent.replaceChildren(template.content.cloneNode(true));
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  const activeKey = name === 'journal' ? 'journal'
    : name === 'photos' ? 'photos' : name === 'moon' ? 'moon' : 'about';
  setActiveNavigation(activeKey);
  modalClose.focus();
  if (name === 'journal') window.setTimeout(initJournal, 50);
  if (name === 'contactcard') initContactCard();
  if (name === 'moon') initMoonRoom();
}
function closePanel(restoreFocus = true) {
  if (backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
  modalContent.replaceChildren();
  if (restoreFocus) previousFocus?.focus();
}
exploreButton?.addEventListener('click', openExplore);
mobileExploreButton?.addEventListener('click', openExplore);
closeExploreButton?.addEventListener('click', () => closeExplore());
document.querySelectorAll('[data-home]').forEach(button => button.addEventListener('click', goHome));
document.querySelectorAll('[data-panel]').forEach(button => button.addEventListener('click', () => openPanel(button.dataset.panel)));
modalClose?.addEventListener('click', () => closePanel());
backdrop?.addEventListener('click', event => { if (event.target === backdrop) closePanel(); });

document.addEventListener('keydown', event => {
  const lightbox = document.querySelector('#moonLightbox');
  if (lightbox && !lightbox.hidden) {
    if (event.key === 'Escape') { closeMoonLightbox(); return; }
    if (event.key === 'ArrowRight') { event.preventDefault(); moveMoonLightbox(1); return; }
    if (event.key === 'ArrowLeft') { event.preventDefault(); moveMoonLightbox(-1); return; }
    trapFocus(event, lightbox);
    return;
  }
  if (!backdrop.hidden) {
    if (event.key === 'Escape') { closePanel(); return; }
    trapFocus(event, backdrop);
    return;
  }
  if (!exploreOverlay.hidden) {
    if (event.key === 'Escape') { closeExplore(); return; }
    trapFocus(event, exploreOverlay);
  }
});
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
 const count = document.querySelector('#moonPhotoCount');
 if (count) count.textContent = `${moonItems.length} PHOTOGRAPH${moonItems.length===1?'':'S'}`;
 if (!moonVisible.length) {
   gallery.innerHTML = `<div class="moon-empty">${moonItems.length ? 'No photographs match this filter.' : 'Your lunar archive is ready for your photographs. Add image files to <code>moon-archive/</code> and list them in <code>moon-photos.json</code>.'}</div>`;
   return;
 }
 gallery.innerHTML = moonVisible.map((item,index) => `
   <button class="moon-card" type="button" data-moon-index="${index}" aria-label="Open ${escapeMoonText(item.title||'Moon photograph')}">
     <img src="${escapeMoonAttr(item.thumb || item.src)}"${item.srcset ? ` srcset="${escapeMoonAttr(item.srcset)}" sizes="(max-width: 560px) 48vw, (max-width: 900px) 30vw, 240px"` : ''} data-full-src="${escapeMoonAttr(item.src)}" alt="${escapeMoonAttr(item.title||'Moon photograph')}" loading="lazy" decoding="async" fetchpriority="low">
     <span>${escapeMoonText(item.date||'MOON ARCHIVE')}${item.location?' · '+escapeMoonText(item.location):''}</span>
   </button>`).join('');
 gallery.querySelectorAll('[data-moon-index]').forEach(button => {
   const image = button.querySelector('img');
   image?.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
   if (image?.complete && image.naturalWidth > 0) image.classList.add('is-loaded');
   image?.addEventListener('error', () => {
     button.classList.add('moon-card--missing');
     image.remove();
     const notice = document.createElement('span');
     notice.className = 'moon-missing-label';
     notice.textContent = 'Photograph unavailable';
     button.append(notice);
     button.disabled = true;
   }, { once: true });
   button.addEventListener('click', () => openMoonLightbox(Number(button.dataset.moonIndex)));
 });
}
function escapeMoonText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function escapeMoonAttr(value){return escapeMoonText(value);}
async function loadMoonGallery() {
 try {
   const response = await fetch('moon-photos.json',{cache:'no-store'});
   if (!response.ok) throw new Error('No moon photo manifest');
   const data = await response.json();
   moonItems = Array.isArray(data.photos) ? data.photos.filter(p => {
     if (!p || typeof p.src !== 'string' || !p.src.trim()) return false;
     const src = p.src.trim();
     return !/^(javascript|data|vbscript):/i.test(src);
   }) : [];
 } catch { moonItems = []; }
 renderMoonGallery();
}
function openMoonLightbox(index) {
 moonLightboxIndex = index;
 const item = moonVisible[index];
 if (!item) return;
 const box = document.querySelector('#moonLightbox');
 const image = document.querySelector('#moonLightboxImage');
 const caption = document.querySelector('#moonLightboxCaption');
 lightboxPreviousFocus = document.activeElement;
 image.onerror = () => {
   image.removeAttribute('src');
   caption.textContent = 'This photograph could not be loaded.';
 };
 image.removeAttribute('src');
 image.alt = item.title || 'Moon photograph';
 image.loading = 'eager';
 image.decoding = 'async';
 image.fetchPriority = 'high';
 image.src = item.src;
 const details = [item.title,item.date,item.location,item.camera,item.lens,item.settings].filter(Boolean);
 caption.textContent = details.join(' · ');
 box.hidden = false;
 box.focus();
 document.querySelector('#moonLightboxClose')?.focus();
}
function closeMoonLightbox(){
 const box = document.querySelector('#moonLightbox');
 if (!box || box.hidden) return;
 box.hidden = true;
 lightboxPreviousFocus?.focus();
}
function moveMoonLightbox(direction){if(!moonVisible.length)return;moonLightboxIndex=(moonLightboxIndex+direction+moonVisible.length)%moonVisible.length;openMoonLightbox(moonLightboxIndex)}
function initMoonRoom(){
 const lightbox = document.querySelector('#moonLightbox');
 if (lightbox && !lightbox.dataset.swipeReady) {
   let touchStartX = 0, touchStartY = 0;
   lightbox.addEventListener('touchstart', event => {
     const touch = event.changedTouches[0]; touchStartX = touch.clientX; touchStartY = touch.clientY;
   }, { passive: true });
   lightbox.addEventListener('touchend', event => {
     const touch = event.changedTouches[0];
     const dx = touch.clientX - touchStartX, dy = touch.clientY - touchStartY;
     if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) moveMoonLightbox(dx < 0 ? 1 : -1);
   }, { passive: true });
   lightbox.dataset.swipeReady = 'true';
 }
 updateMoonDisplay();
 loadMoonGallery();
 document.querySelector('#moonSearch')?.addEventListener('input',renderMoonGallery);
 document.querySelector('#moonFilter')?.addEventListener('change',renderMoonGallery);
 document.querySelector('#moonLightboxClose')?.addEventListener('click',closeMoonLightbox);
 document.querySelector('#moonLightboxPrev')?.addEventListener('click',()=>moveMoonLightbox(-1));
 document.querySelector('#moonLightboxNext')?.addEventListener('click',()=>moveMoonLightbox(1));
 document.querySelector('#moonLightbox')?.addEventListener('click',e=>{if(e.target.id==='moonLightbox')closeMoonLightbox()});
}
