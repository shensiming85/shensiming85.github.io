const navigation = document.getElementById("site-nav");
const menuButton = document.querySelector(".nav-toggle");
const sectionLinks = [...navigation.querySelectorAll('a[href^="#"]')];
const sections = sectionLinks.map((link) => document.querySelector(link.hash));
const compactLayout = window.matchMedia("(max-width: 43rem)");

document.documentElement.classList.add("js");

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
});

navigation.addEventListener("click", (event) => {
  const anchor = event.target.closest("a");
  if (!anchor || !compactLayout.matches) return;
  setMenu(false);
  const sectionIndex = sectionLinks.indexOf(anchor);
  if (sectionIndex >= 0) sections[sectionIndex].focus({ preventScroll: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

compactLayout.addEventListener("change", () => setMenu(false));

const header = document.querySelector(".site-header");
let updateQueued = false;

function updateCurrentSection() {
  const threshold = header.getBoundingClientRect().bottom + 28;
  const nearEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  const current = nearEnd && window.scrollY > 0
    ? sections.at(-1)
    : sections.findLast((section) => section.getBoundingClientRect().top <= threshold);

  for (const [index, link] of sectionLinks.entries()) {
    if (sections[index] === current) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  updateQueued = false;
}

function scheduleSectionUpdate() {
  if (updateQueued) return;
  updateQueued = true;
  requestAnimationFrame(updateCurrentSection);
}

window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
window.addEventListener("resize", scheduleSectionUpdate);
window.addEventListener("hashchange", scheduleSectionUpdate);
scheduleSectionUpdate();

const filter = document.getElementById("write-up-topic");
const notes = [...document.querySelectorAll("[data-topic]")];
const status = document.querySelector(".work-status");

filter.addEventListener("change", () => {
  let visible = 0;
  for (const entry of notes) {
    entry.hidden = filter.value !== "all" && filter.value !== entry.dataset.topic;
    if (!entry.hidden) visible += 1;
  }
  status.textContent = `${visible} ${visible === 1 ? "write-up" : "write-ups"} shown`;
  scheduleSectionUpdate();
});
filter.closest(".work-filter").hidden = false;
