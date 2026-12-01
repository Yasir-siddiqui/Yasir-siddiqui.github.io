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
let mapInstance = null;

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
function escapeMapText(value) {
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
function showLocationDetails(place) {
  const panel = document.querySelector('#locationDetails');
  if (!panel || !place) return;
  const postLink = validInstagramPostUrl(place.instagramUrl)
    ? `<a class="location-instagram-link" href="${escapeMapText(place.instagramUrl)}" target="_blank" rel="noopener noreferrer">VIEW INSTAGRAM POST ↗</a>`
    : '<span class="location-post-pending">INSTAGRAM POST LINK CAN BE ADDED LATER</span>';
  const photo = place.image
    ? `<img class="location-photo" src="${escapeMapText(place.image)}" alt="${escapeMapText(place.name)}" loading="lazy">`
    : '';
  panel.innerHTML = `${photo}<div class="location-detail-copy"><span class="section-kicker">LOCATION / ${escapeMapText(place.visited || 'TRAVEL NOTES')}</span><h3>${escapeMapText(place.name)}</h3><p class="location-region">${escapeMapText(place.region || '')}</p><p>${escapeMapText(place.description || 'A place from the journey.')}</p><div class="location-detail-footer">${postLink}</div></div>`;
  panel.hidden = false;
}
async function initMap() {
  const el = document.querySelector('#travelMap');
  if (!el) return;
  if (!window.L) {
    el.innerHTML = '<p class="map-fallback" role="status">The map could not load. Please check your internet connection and try again.</p>';
    return;
  }
  if (mapInstance) { mapInstance.invalidateSize(); return; }
  try {
    const response = await fetch('./travel-locations.json');
    if (!response.ok) throw new Error('Could not load travel locations');
    const data = await response.json();
    const places = Array.isArray(data.locations) ? data.locations.filter(place =>
      place && typeof place.name === 'string' &&
      Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lng)) &&
      Math.abs(Number(place.lat)) <= 90 && Math.abs(Number(place.lng)) <= 180
    ) : [];
    mapInstance = L.map(el, { scrollWheelZoom: false }).setView([22.7, 72.5], 6);
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance);
    tiles.on('tileerror', () => {
      if (!el.querySelector('.map-load-note')) {
        const note = document.createElement('p');
        note.className = 'map-load-note';
        note.setAttribute('role', 'status');
        note.textContent = 'Some map tiles could not load. Check your connection.';
        el.append(note);
      }
    });
    const bounds = [];
    places.forEach(place => {
      const lat = Number(place.lat), lng = Number(place.lng);
      bounds.push([lat, lng]);
      const marker = L.marker([lat, lng]).addTo(mapInstance);
      const popup = `<div class="map-popup"><strong>${escapeMapText(place.name)}</strong><span>${escapeMapText(place.region || '')}</span><button type="button" class="map-popup-button" data-location-id="${escapeMapText(place.id || '')}">EXPLORE THIS PLACE ↗</button></div>`;
      marker.bindPopup(popup);
      marker.on('popupopen', event => {
        const button = event.popup.getElement()?.querySelector('button[data-location-id]');
        if (button) button.onclick = () => showLocationDetails(place);
      });
    });
    if (bounds.length > 1) mapInstance.fitBounds(bounds, { padding: [24, 24], maxZoom: 7 });
    else if (bounds.length === 1) mapInstance.setView(bounds[0], 10);
    if (!places.length) {
      const note = document.createElement('p');
      note.className = 'map-fallback';
      note.textContent = 'No places have been added yet. Add your first destination to travel-locations.json.';
      el.append(note);
    }
  } catch {
    mapInstance = null;
    el.innerHTML = '<p class="map-fallback" role="status">The travel map could not load its locations. Check your connection and try again.</p>';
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
  const activeKey = name === 'map' || name === 'rides' || name === 'notes' ? 'travel'
    : name === 'photos' ? 'photos' : name === 'moon' ? 'moon' : 'about';
  setActiveNavigation(activeKey);
  modalClose.focus();
  if (name === 'map') window.setTimeout(initMap, 100);
  if (name === 'contactcard') initContactCard();
  if (name === 'moon') initMoonRoom();
}
function closePanel(restoreFocus = true) {
  if (backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
  modalContent.replaceChildren();
  if (mapInstance) { mapInstance.remove(); mapInstance = null; }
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
     <img src="${escapeMoonAttr(item.src)}" alt="${escapeMoonAttr(item.title||'Moon photograph')}" loading="lazy">
     <span>${escapeMoonText(item.date||'MOON ARCHIVE')}${item.location?' · '+escapeMoonText(item.location):''}</span>
   </button>`).join('');
 gallery.querySelectorAll('[data-moon-index]').forEach(button => {
   const image = button.querySelector('img');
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
 image.src = item.src;
 image.alt = item.title || 'Moon photograph';
 const details = [item.title,item.date,item.location,item.camera,item.lens,item.settings].filter(Boolean);
 caption.textContent = details.join(' · ');
 box.hidden = false;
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
 updateMoonDisplay();
 loadMoonGallery();
 document.querySelector('#moonSearch')?.addEventListener('input',renderMoonGallery);
 document.querySelector('#moonFilter')?.addEventListener('change',renderMoonGallery);
 document.querySelector('#moonLightboxClose')?.addEventListener('click',closeMoonLightbox);
 document.querySelector('#moonLightboxPrev')?.addEventListener('click',()=>moveMoonLightbox(-1));
 document.querySelector('#moonLightboxNext')?.addEventListener('click',()=>moveMoonLightbox(1));
 document.querySelector('#moonLightbox')?.addEventListener('click',e=>{if(e.target.id==='moonLightbox')closeMoonLightbox()});
}
