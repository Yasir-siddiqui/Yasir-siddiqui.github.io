const menuButton = document.querySelector('#menuButton');
const menuPanel = document.querySelector('#menuPanel');
const backdrop = document.querySelector('#modalBackdrop');
const modalContent = document.querySelector('#modalContent');
const modalClose = document.querySelector('#modalClose');
let previousFocus = null;
let mapInstance = null;

function closeMenu() {
  menuPanel.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
}
function openPanel(name) {
  const template = document.querySelector(`#${name}-template`);
  if (!template) return;
  previousFocus = document.activeElement;
  closeMenu();
  modalContent.replaceChildren(template.content.cloneNode(true));
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  modalClose.focus();
  if (name === 'map') setTimeout(initMap, 80);
}
function closePanel() {
  backdrop.hidden = true;
  document.body.style.overflow = '';
  modalContent.replaceChildren();
  if (mapInstance) { mapInstance.remove(); mapInstance = null; }
  if (previousFocus) previousFocus.focus();
}
function initMap() {
  const el = document.querySelector('#travelMap');
  if (!el || !window.L || mapInstance) return;
  mapInstance = L.map(el, {scrollWheelZoom:false}).setView([22.7,72.5], 6);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18, attribution: '&copy; OpenStreetMap contributors'
  }).addTo(mapInstance);
  const places = [
    ['Vapi',20.371,72.904],['Daman',20.397,72.833],['Silvassa',20.276,73.008],
    ['Jawhar',19.912,73.227],['Saputara',20.575,73.748],
    ['Statue of Unity',21.838,73.719],['Delhi',28.614,77.209]
  ];
  places.forEach(([name,lat,lng]) => L.marker([lat,lng]).addTo(mapInstance).bindPopup(name));
}
menuButton.addEventListener('click', () => {
  const open = menuPanel.hidden;
  menuPanel.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('[data-panel]').forEach(button => {
  button.addEventListener('click', () => openPanel(button.dataset.panel));
});
modalClose.addEventListener('click', closePanel);
backdrop.addEventListener('click', event => { if (event.target === backdrop) closePanel(); });
document.addEventListener('click', event => {
  if (!menuPanel.hidden && !event.target.closest('.menu-wrap')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (!backdrop.hidden) closePanel();
    else closeMenu();
  }
});
