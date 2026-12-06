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
let moonCountdownInterval = null;

function hidePageLoader() {
  document.querySelector('#pageLoader')?.classList.add('is-hidden');
}
const yearNode = document.querySelector('#currentYear');
if (yearNode) yearNode.textContent = String(new Date().getFullYear());
if (document.readyState === 'complete') hidePageLoader();
else window.addEventListener('load', hidePageLoader, { once: true });
window.setTimeout(hidePageLoader, 3500);

// Load the Instagram embed immediately; reveal a fallback if it never renders.
(function loadInstagramWidget() {
  const frame = document.querySelector('.feed-frame');
  const widget = frame?.querySelector('behold-widget');
  if (!frame || !widget || widget.dataset.widgetLoaderRequested) return;
  widget.dataset.widgetLoaderRequested = 'true';
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://w.behold.so/widget.js';
  script.async = true;
  document.head.appendChild(script);
  window.setTimeout(() => {
    const rendered = widget.shadowRoot || widget.children.length > 0;
    if (!rendered) frame.classList.add('is-failed');
  }, 5000);
})();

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
function goHome(updateHistory = true) {
  closeExplore(false);
  closePanel(false, false);
  if (updateHistory && window.location.hash) history.replaceState({ section: 'home' }, '', window.location.pathname + window.location.search);
  if (updateHistory) lastHandledRoute = '';
  document.title = 'Yasir Siddiqui — Personal Journal';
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
function openJournalPhoto(items, index, placeName) {
  const item = items[index];
  if (!item) return;
  let box = document.querySelector('#journalPhotoLightbox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'journalPhotoLightbox';
    box.className = 'journal-photo-lightbox';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label','Journal photograph viewer'); box.tabIndex=-1;
    box.hidden = true;
    box.innerHTML = `<button type="button" class="journal-photo-close" aria-label="Close photograph">×</button><button type="button" class="journal-photo-prev" aria-label="Previous photograph">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="journal-photo-next" aria-label="Next photograph">›</button>`;
    document.body.append(box);
    box.querySelector('.journal-photo-close').addEventListener('click',()=>{box.hidden=true;box._previousFocus?.focus();});
    box.addEventListener('click',e=>{if(e.target===box){box.hidden=true;box._previousFocus?.focus();}});
    box.querySelector('.journal-photo-prev').addEventListener('click',()=>showJournalPhotoAt(-1));
    box.querySelector('.journal-photo-next').addEventListener('click',()=>showJournalPhotoAt(1));
  }
  box._items=items; box._index=index; box._placeName=placeName; box._previousFocus=document.activeElement;
  const paint=()=>{
    const current=box._items[box._index];
    const image=box.querySelector('img'); image.src=current.src; image.alt=current.alt||placeName;
    box.querySelector('figcaption').textContent=[placeName,current.caption,current.date].filter(Boolean).join(' · ');
    box.querySelector('.journal-photo-prev').hidden=items.length<2;
    box.querySelector('.journal-photo-next').hidden=items.length<2;
  };
  box._paint=paint; paint(); box.hidden=false; box.querySelector('.journal-photo-close').focus();
}
function showJournalPhotoAt(direction) {
  const box=document.querySelector('#journalPhotoLightbox'); if(!box||box.hidden||!box._items?.length)return;
  box._index=(box._index+direction+box._items.length)%box._items.length; box._paint();
}
function showJournalPlace(place) {
  const panel = document.querySelector('#journalPlaceDetail');
  if (!panel || !place) return;
  const posts = Array.isArray(place.posts) ? place.posts.filter(post => post && validInstagramPostUrl(post.url)) : [];
  const placePhotos = Array.isArray(place.photos) ? place.photos.filter(photo => photo && typeof photo.src === 'string' && photo.src.trim()) : [];
  const photoItems = placePhotos.length ? placePhotos : (place.image ? [{src:place.image,alt:place.name,caption:'REFERENCE PHOTOGRAPH',source:place.image_source,credit:place.image_credit,reference:true}] : []);
  const heroMarkup = photoItems.length
    ? `<div class="journal-photo-gallery" aria-label="Photographs from ${escapeHtml(place.name)}">${photoItems.map((photo,index)=>`<figure class="diary-detail-photo"><button type="button" class="journal-photo-open" data-journal-photo="${index}" aria-label="View photograph ${index+1} of ${photoItems.length}"><img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || place.name)}" loading="lazy" decoding="async"></button>${photo.caption||photo.credit||photo.reference?`<figcaption>${escapeHtml(photo.caption || (photo.reference?'REFERENCE PHOTOGRAPH': ''))}${photo.credit?` · <a href="${escapeHtml(photo.source || '#')}" target="_blank" rel="noopener noreferrer">${escapeHtml(photo.credit)}</a>`:''}</figcaption>`:''}</figure>`).join('')}</div>`
    : '';
  const postMarkup = posts.length
    ? `<div class="diary-moments">${posts.map((post, index) => `
        <a class="diary-moment-link" href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer">
          <span class="diary-moment-index">${String(index + 1).padStart(2,'0')}</span>
          <span>${escapeHtml(post.caption || 'A moment from this place')}</span>
          <b aria-hidden="true">↗</b>
        </a>`).join('')}</div>`
    : `<div class="diary-empty-state" role="note">
        <svg viewBox="0 0 96 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M58 12a11 11 0 1 0 0 22 13 13 0 0 1 0-22Z" fill="currentColor" fill-opacity=".14"/>
          <path d="M8 44c6 0 6 3 12 3s6-3 12-3 6 3 12 3 6-3 12-3 6 3 12 3 6-3 12-3"/>
          <path d="M16 53c4 0 4 2 8 2s4-2 8-2 4 2 8 2 4-2 8-2 4 2 8 2 4-2 8-2 4 2 8 2"/>
          <circle cx="80" cy="16" r=".9" fill="currentColor" stroke="none"/>
          <circle cx="88" cy="26" r=".7" fill="currentColor" stroke="none"/>
          <circle cx="22" cy="20" r=".8" fill="currentColor" stroke="none"/>
          <circle cx="34" cy="12" r=".6" fill="currentColor" stroke="none"/>
        </svg>
        <p>This little corner is still taking shape. Photographs, notes, and stories will find their way here soon.</p>
      </div>`;
  panel.innerHTML = `
    <button class="journal-back" type="button" id="journalBack">← BACK TO THE DIARY</button>
    <div class="diary-detail-heading">
      <span class="section-kicker">A PAGE FROM THE JOURNAL · ${escapeHtml(place.group || place.region || 'INDIA').toUpperCase()}</span>
      <h3>${escapeHtml(place.name)}<span class="diary-title-period">.</span></h3>
      <p class="journal-place-location">${escapeHtml(place.place || '')} · ${escapeHtml(place.region || '')}</p>
    </div>
    ${heroMarkup}
    <p class="journal-place-description">${escapeHtml(place.description || '')}</p>
    <div class="diary-detail-rule"><span>KEPT IN THESE PAGES</span><span>${String(photoItems.length + posts.length).padStart(2,'0')} ${photoItems.length + posts.length === 1 ? 'MOMENT' : 'MOMENTS'}</span></div>
    ${postMarkup}`;
  panel.querySelectorAll('.diary-detail-photo img').forEach(img => img.addEventListener('error', event => {
    const fallback=document.createElement('div');
    fallback.className='diary-card-image-placeholder';
    fallback.textContent='PHOTOGRAPH UNAVAILABLE';
    event.currentTarget.replaceWith(fallback);
  }, {once:true}));
  panel.querySelectorAll('[data-journal-photo]').forEach(button => button.addEventListener('click', () => openJournalPhoto(photoItems, Number(button.dataset.journalPhoto), place.name)));
  panel.hidden = false;
  panel.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  panel.querySelector('#journalBack')?.addEventListener('click',()=>{
    panel.hidden=true;
    document.querySelector('#journalPlaceList')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  });
}
async function initJournal() {
  const list=document.querySelector('#journalPlaceList');
  const filters=document.querySelector('#journalFilters');
  if(!list)return;
  try {
    const response=await fetch('./journal-locations.json');
    if(!response.ok)throw new Error('Could not load journal locations');
    const data=await response.json();
    const places=Array.isArray(data.locations)?data.locations.filter(p=>p&&typeof p.name==='string'&&typeof p.id==='string'):[];
    if(!places.length){list.innerHTML='<p class="journal-loading">No pages have been added yet.</p>';return;}
    const regions=[...new Set(places.map(p=>p.group || p.region || 'Other pages'))];
    const makeCard=(p,index)=> {
      const postCount=Array.isArray(p.posts)?p.posts.filter(post=>post&&validInstagramPostUrl(post.url)).length:0;
      const wide=(index%7===0)?' diary-card-wide':'';
      const image=p.image
        ? `<img class="diary-card-image" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async">`
        : `<span class="diary-card-image-placeholder" aria-hidden="true">A MOMENT, KEPT</span>`;
      return `<button class="diary-card${wide}" type="button" data-journal-place="${escapeHtml(p.id)}" style="--diary-index:${index}">
        <span class="diary-card-photo">${image}<span class="diary-photo-number">${String(index+1).padStart(2,'0')}</span></span>
        <span class="diary-card-meta"><span>${escapeHtml(p.group || p.region || 'A PLACE')}</span><span>${postCount ? `${String(postCount).padStart(2,'0')} ${postCount===1?'POST':'POSTS'}` : 'A PAGE FROM THE DIARY'}</span></span>
        <span class="diary-card-title">${escapeHtml(p.name)}</span>
        <span class="diary-card-place">${escapeHtml(p.place || '')}</span>
        <span class="diary-card-note">${escapeHtml(p.description || '')}</span>
        <span class="diary-card-open">TURN THE PAGE <b>↗</b></span>
      </button>`;
    };
    const render=(region='ALL')=>{
      const visible=places.filter(p=>region==='ALL'||(p.group||p.region||'Other pages')===region);
      list.innerHTML=visible.map(p=>makeCard(p,places.indexOf(p))).join('');
      list.querySelectorAll('.diary-card-image').forEach(img=>img.addEventListener('error',()=>{
        const fallback=document.createElement('span');
        fallback.className='diary-card-image-placeholder';
        fallback.textContent='PHOTOGRAPH UNAVAILABLE';
        img.replaceWith(fallback);
      },{once:true}));
      list.querySelectorAll('[data-journal-place]').forEach(button=>button.addEventListener('click',()=>{
        showJournalPlace(places.find(p=>p.id===button.dataset.journalPlace));
      }));
      if(filters)filters.querySelectorAll('[data-diary-filter]').forEach(btn=>{
        const active=btn.dataset.diaryFilter===region;
        btn.classList.toggle('active',active);
        btn.setAttribute('aria-pressed',String(active));
      });
    };
    if(filters){
      filters.innerHTML=[['ALL','ALL PAGES'],...regions.map(r=>[r,r])].map(([value,label])=>
        `<button type="button" data-diary-filter="${escapeHtml(value)}" aria-pressed="${value==='ALL'}">${escapeHtml(label)}</button>`
      ).join('');
      filters.querySelectorAll('[data-diary-filter]').forEach(btn=>btn.addEventListener('click',()=>render(btn.dataset.diaryFilter)));
    }
    render();
  } catch {
    list.innerHTML='<p class="journal-loading" role="status">The diary could not be opened. Please check your connection and try again.</p>';
  }
}
const PANEL_ROUTES = { journal: 'journal', moon: 'moon', about: 'about', collab: 'collab', contactcard: 'contact', colophon: 'colophon' };
const PANEL_TITLES = { journal: 'Journal', moon: 'Moon Room', about: 'About', collab: 'Collaborations', contactcard: 'Contact', colophon: 'Colophon' };
let lastHandledRoute = window.location.hash;
function openPanel(name, updateHistory = true) {
  stopMoonCountdown();
  const template = document.querySelector(`#${name}-template`);
  if (!template) return;
  if (updateHistory) {
    const route = PANEL_ROUTES[name] || name;
    if (window.location.hash !== `#${route}`) history.pushState({ section: route }, '', `#${route}`);
    lastHandledRoute = `#${route}`;
  }
  document.title = `${PANEL_TITLES[name] || 'Personal Journal'} — Yasir Siddiqui`;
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
function closePanel(restoreFocus = true, updateHistory = true) {
  stopMoonCountdown();
  if (backdrop.hidden) return;
  const journalPhotoBox=document.querySelector('#journalPhotoLightbox');
  if(journalPhotoBox) journalPhotoBox.hidden=true;
  if (updateHistory && window.location.hash) history.replaceState({ section: 'home' }, '', window.location.pathname + window.location.search);
  if (updateHistory) lastHandledRoute = '';
  document.title = 'Yasir Siddiqui — Personal Journal';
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

function openRouteFromHash() {
  const route = window.location.hash.replace(/^#/, '').toLowerCase();
  const routeToPanel = { journal: 'journal', moon: 'moon', about: 'about', collab: 'collab', contact: 'contactcard', colophon: 'colophon' };
  if (window.location.hash === lastHandledRoute && !backdrop.hidden) return;
  lastHandledRoute = window.location.hash;
  const panel = routeToPanel[route];
  if (panel) openPanel(panel, false);
  else if (!route) {
    closeExplore(false);
    closePanel(false, false);
    document.title = 'Yasir Siddiqui — Personal Journal';
    setActiveNavigation('home');
  }
}
window.addEventListener('popstate', openRouteFromHash);
window.addEventListener('hashchange', openRouteFromHash);
openRouteFromHash();

document.addEventListener('keydown', event => {
  const journalPhotoBox=document.querySelector('#journalPhotoLightbox');
  if(journalPhotoBox && !journalPhotoBox.hidden){
    if(event.key==='Escape'){journalPhotoBox.hidden=true;journalPhotoBox._previousFocus?.focus();return;}
    if(event.key==='ArrowRight'){event.preventDefault();showJournalPhotoAt(1);return;}
    if(event.key==='ArrowLeft'){event.preventDefault();showJournalPhotoAt(-1);return;}
    trapFocus(event,journalPhotoBox);
  }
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
function stopMoonCountdown() {
 if (moonCountdownInterval !== null) {
   window.clearInterval(moonCountdownInterval);
   moonCountdownInterval = null;
 }
}
function updateMoonDisplay() {
 const s = lunarState();
 const phase = document.querySelector('#moonPhase');
 if (!phase) return;
 phase.textContent = s.phase;
 document.querySelector('#moonIllumination').textContent = `${Math.round(s.illumination * 100)}%`;
 document.querySelector('#moonAge').textContent = `${s.age.toFixed(1)} days`;
 document.querySelector('#nextFullMoon').textContent = s.nextFull.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
 const countdown = document.querySelector('#moonCountdown');
 if (countdown) {
   const seconds = Math.max(0, Math.floor((s.nextFull - new Date()) / 1000));
   const d = Math.floor(seconds / 86400), h = Math.floor(seconds % 86400 / 3600), m = Math.floor(seconds % 3600 / 60), sec = seconds % 60;
   countdown.textContent = `${d}d ${h}h ${m}m ${sec}s remaining`;
 }
 drawMoonDisc(document.querySelector('#moonDisc'), s.age, s.illumination, s.phase);
}
function drawMoonDisc(disc, age, illumination, phase) {
 if (!disc) return;
 const waxing = age < SYNODIC_MONTH / 2;
 const shadow = Math.max(0, Math.min(100, (1 - illumination) * 100));
 const label = `${phase}, ${Math.round(illumination*100)}% illuminated`;
 disc.style.background = `linear-gradient(${waxing ? '90deg' : '270deg'}, #292d38 0 ${shadow}%, #e6e4d9 ${shadow}% 100%)`;
 disc.style.boxShadow = '0 0 32px #d8d5c544,inset -10px -5px 20px #77766b55';
 disc.title = label;
 disc.setAttribute('aria-label', label);
}
function initMoonSimulator() {
 const slider = document.querySelector('#moonDaySlider');
 if (!slider) return;
 const update = () => {
   const age = Number(slider.value);
   const illumination = (1 - Math.cos(2 * Math.PI * age / SYNODIC_MONTH)) / 2;
   let phase;
   if (age < 1.1 || age >= 28.4) phase = 'New Moon';
   else if (age < 6.4) phase = 'Waxing Crescent';
   else if (age < 8.1) phase = 'First Quarter';
   else if (age < 13.8) phase = 'Waxing Gibbous';
   else if (age < 15.8) phase = 'Full Moon';
   else if (age < 21.4) phase = 'Waning Gibbous';
   else if (age < 23.2) phase = 'Last Quarter';
   else phase = 'Waning Crescent';
   document.querySelector('#moonDayValue').textContent = `${age.toFixed(1)} days`;
   document.querySelector('#simulatorPhase').textContent = phase;
   document.querySelector('#simulatorIllumination').textContent = `${Math.round(illumination*100)}% illuminated`;
   drawMoonDisc(document.querySelector('#simulatorMoon'), age, illumination, phase);
 };
 slider.addEventListener('input', update);
 update();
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
     <span>${escapeMoonText(item.date||'MOON ARCHIVE')}${item.phase?' · '+escapeMoonText(item.phase):''}${Number.isFinite(item.illumination_percent)?' · '+item.illumination_percent+'%':''}${item.location?' · '+escapeMoonText(item.location):''}</span>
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
   const response = await fetch('moon-photos.json');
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
 const details = [item.title,item.date,item.phase,Number.isFinite(item.illumination_percent)?`${item.illumination_percent}% illuminated`:null,item.location,item.camera,item.lens,item.settings].filter(Boolean);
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
 stopMoonCountdown();
 moonCountdownInterval = window.setInterval(updateMoonDisplay, 1000);
 initMoonSimulator();
 loadMoonGallery();
 document.querySelector('#moonSearch')?.addEventListener('input',renderMoonGallery);
 document.querySelector('#moonFilter')?.addEventListener('change',renderMoonGallery);
 document.querySelector('#moonLightboxClose')?.addEventListener('click',closeMoonLightbox);
 document.querySelector('#moonLightboxPrev')?.addEventListener('click',()=>moveMoonLightbox(-1));
 document.querySelector('#moonLightboxNext')?.addEventListener('click',()=>moveMoonLightbox(1));
 document.querySelector('#moonLightbox')?.addEventListener('click',e=>{if(e.target.id==='moonLightbox')closeMoonLightbox()});
}

// Site-wide light/dark theme preference.
(function initSiteTheme(){
  const button = document.querySelector('#themeToggle');
  if (!button) return;
  const stored = (() => { try { return localStorage.getItem('atlas-theme'); } catch { return null; } })();
  const initial = stored === 'dark' ? 'dark' : 'light';
  function applyTheme(theme){
    document.documentElement.dataset.theme = theme;
    document.body.dataset.theme = theme;
    const light = theme === 'light';
    button.setAttribute('aria-checked', String(!light));
    button.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    const icon = button.querySelector('.theme-toggle-icon');
    const label = button.querySelector('.theme-toggle-label');
    if (icon) icon.textContent = light ? '☼' : '☾';
    if (label) label.textContent = light ? 'DARK' : 'LIGHT';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f1ebdd' : '#171815');
  }
  applyTheme(initial);
  button.addEventListener('click', () => {
    const next = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('atlas-theme', next); } catch { /* Theme still works for this visit. */ }
  });
})();


// Back-to-top: reveal after scrolling, smoothly return to top on click.
(function initBackToTop(){
  const button = document.querySelector('#backToTop');
  if (!button) return;
  const threshold = 400;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;
  function update(){
    button.classList.toggle('is-visible', window.scrollY > threshold);
    ticking = false;
  }
  function onScroll(){
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    const firstNav = window.matchMedia('(max-width: 760px)').matches
      ? document.querySelector('.mobile-dock [data-home]')
      : document.querySelector('.desktop-nav [data-home]');
    firstNav?.focus();
  });
})();
