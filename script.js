const backdrop = document.querySelector('#panelBackdrop');
const panelContent = document.querySelector('#panelContent');
const closeButton = document.querySelector('#closePanel');
let lastFocus = null;

function openPanel(name) {
  const template = document.querySelector(`#${name}-template`);
  if (!template) return;
  lastFocus = document.activeElement;
  panelContent.replaceChildren(template.content.cloneNode(true));
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  closeButton.focus();
}
function closePanel() {
  backdrop.hidden = true;
  document.body.style.overflow = '';
  panelContent.replaceChildren();
  if (lastFocus) lastFocus.focus();
}
document.querySelectorAll('[data-panel]').forEach(button => {
  button.addEventListener('click', () => openPanel(button.dataset.panel));
});
closeButton.addEventListener('click', closePanel);
backdrop.addEventListener('click', event => {
  if (event.target === backdrop) closePanel();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !backdrop.hidden) closePanel();
});
