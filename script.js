const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();


// Behold automatic Instagram feed
const INSTAGRAM_FEED_ID = "eDUSEl2qqlpWKDX1otaE";
const feedHost = document.getElementById("instagram-feed");

if (feedHost) {
  feedHost.innerHTML = "";
  const widget = document.createElement("behold-widget");
  widget.setAttribute("feed-id", INSTAGRAM_FEED_ID);
  feedHost.appendChild(widget);

  if (!document.querySelector('script[data-behold-widget="true"]')) {
    const beholdScript = document.createElement("script");
    beholdScript.type = "module";
    beholdScript.src = "https://w.behold.so/widget.js";
    beholdScript.dataset.beholdWidget = "true";
    document.head.appendChild(beholdScript);
  }
}
