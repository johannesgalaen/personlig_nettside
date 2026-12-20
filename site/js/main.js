/* ==========================================================================
   Språkbytte (NO / EN), lyst/mørkt tema, prosjektfilter og lightbox
   ========================================================================== */

const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

// Automatisk årstall i bunntekst
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// ==========================================================================
// Lyst / mørkt fargetema
// ==========================================================================
const root = document.documentElement;
const themeToggleBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;
    themeToggleBtn.setAttribute(
      "aria-label",
      theme === "dark" ? "Bytt til lyst tema / Switch to light theme" : "Bytt til mørkt tema / Switch to dark theme"
    );
  }
}

const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeToggleBtn?.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  applyTheme(next);
});

// ==========================================================================
// Tospråklig innhold (NO / EN)
// Elementer merkes med data-no="..." og data-en="..."
// ==========================================================================
const langButtons = document.querySelectorAll(".lang-btn");

function updateFilterCount(lang) {
  const countEl = document.getElementById("project-count");
  if (!countEl) return;
  const visible = document.querySelectorAll(".project-card:not(.is-hidden)").length;
  const total = document.querySelectorAll(".project-card").length;
  if (lang === "en") {
    countEl.textContent = `Showing ${visible} of ${total} projects`;
  } else {
    countEl.textContent = `Viser ${visible} av ${total} prosjekter`;
  }
}

function applyLanguage(lang) {
  const safeLang = lang === "en" ? "en" : "no";
  root.setAttribute("lang", safeLang);
  localStorage.setItem("lang", safeLang);

  // Oppdater sidetittel
  const titleEl = document.querySelector("title[data-no][data-en]");
  if (titleEl) {
    document.title = titleEl.getAttribute(`data-${safeLang}`) || document.title;
  }

  // Oppdater alle oversatte elementer
  document.querySelectorAll("[data-no][data-en]").forEach((el) => {
    if (el.tagName === "TITLE") return;
    const text = el.getAttribute(`data-${safeLang}`);
    if (text !== null) {
      el.textContent = text;
    }
  });

  // Oppdater aktiv språkknapp
  langButtons.forEach((btn) => {
    const isActive = btn.getAttribute("data-lang") === safeLang;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  updateFilterCount(safeLang);
}

const savedLang = localStorage.getItem("lang") || "no";
applyLanguage(savedLang);

langButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    applyLanguage(btn.getAttribute("data-lang"));
  });
});

// ==========================================================================
// Prosjektfilter (på prosjekter.html)
// ==========================================================================
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

if (filterButtons.length > 0 && projectCards.length > 0) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const cardCat = card.getAttribute("data-category");
        const match = category === "all" || cardCat === category;
        card.classList.toggle("is-hidden", !match);
      });

      updateFilterCount(root.getAttribute("lang") || "no");
      requestRevealUpdate();
    });
  });
}

// ==========================================================================
// Lightbox for klikkbare bilder (bilder med data-lightbox)
// ==========================================================================
const zoomableImages = document.querySelectorAll("img[data-lightbox]");
if (zoomableImages.length > 0) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Lukk bilde">&times;</button>
    <div class="lightbox-inner">
      <img src="" alt="">
      <p class="lightbox-caption"></p>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector("img");
  const lbCaption = lightbox.querySelector(".lightbox-caption");
  const lbClose = lightbox.querySelector(".lightbox-close");

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  zoomableImages.forEach((img) => {
    img.addEventListener("click", () => {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      const figCaption = img.closest("figure")?.querySelector("figcaption");
      lbCaption.textContent = figCaption ? figCaption.textContent : img.alt;
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target === lbClose) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}

// ==========================================================================
// Scroll-styrt fade på ALLE sider: 0 % utenfor bildet, 100 % når hele er inne
// Gjelder overskrifter, tekst, kort, tidslinjepunkter og figurer
// ==========================================================================
const AUTO_REVEAL_SELECTOR = [
  ".reveal",
  "main .section-header",
  "main .timeline-item",
  "main .aside-card",
  "main .edu-card",
  "main .course-card",
  "main .project-card",
  "main .filter-bar",
  "main .toolbox-panel",
  ".site-footer"
].join(", ");

const revealItems = Array.from(new Set(document.querySelectorAll(AUTO_REVEAL_SELECTOR)));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let requestRevealUpdate = () => {};

if (revealItems.length > 0 && !prefersReducedMotion) {
  revealItems.forEach((el) => {
    el.style.willChange = "opacity, transform";
  });

  let ticking = false;

  function updateScrollReveal() {
    ticking = false;
    const vh = window.innerHeight || document.documentElement.clientHeight;

    for (const el of revealItems) {
      const rect = el.getBoundingClientRect();
      if (rect.height === 0) continue; // skjulte kort (f.eks. filtrert bort)
      const span = Math.max(Math.min(rect.height, vh * 0.72), 50);
      // 0 når toppen akkurat når bunnen av vinduet, 1 når hele elementet er inne i bildet
      let progress = (vh - rect.top) / span;
      if (progress < 0) progress = 0;
      if (progress > 1) progress = 1;

      el.style.opacity = progress.toFixed(3);
      el.style.transform = `translateY(${((1 - progress) * 20).toFixed(1)}px)`;
    }
  }

  requestRevealUpdate = function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollReveal);
    }
  };

  updateScrollReveal();
  window.addEventListener("scroll", requestRevealUpdate, { passive: true });
  window.addEventListener("resize", requestRevealUpdate, { passive: true });
  window.addEventListener("load", requestRevealUpdate, { passive: true });
} else {
  revealItems.forEach((el) => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
}

// ==========================================================================
// Automatisk avspilling av videoer når de scrolles inn i synsfeltet
// ==========================================================================
const scrollVideos = document.querySelectorAll("video[data-autoplay-scroll]");
if (scrollVideos.length > 0 && "IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: [0, 0.35, 0.7] }
  );

  scrollVideos.forEach((video) => {
    video.muted = true;
    videoObserver.observe(video);
  });
}

// Lyd av/på-knapp på autoplay-videoer
document.querySelectorAll(".sound-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mediaBox = btn.closest(".aside-media");
    const video = mediaBox?.querySelector("video");
    if (!video) return;
    video.muted = !video.muted;
    const isMuted = video.muted;
    btn.setAttribute("data-no", isMuted ? "🔇 Lyd av" : "🔊 Lyd på");
    btn.setAttribute("data-en", isMuted ? "🔇 Muted" : "🔊 Sound on");
    const lang = root.getAttribute("lang") || "no";
    btn.textContent = btn.getAttribute(`data-${lang}`);
    if (!isMuted && video.paused) {
      video.play().catch(() => {});
    }
  });
});

// ==========================================================================
// Verktøyboks på fagkombinasjon.html: scroll til emne + kort markering
// ==========================================================================
document.querySelectorAll(".tool-chip[href^='#']").forEach((chip) => {
  chip.addEventListener("click", (e) => {
    const targetId = chip.getAttribute("href").slice(1);
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    e.preventDefault();
    targetEl.classList.add("is-visible");
    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    document.querySelectorAll(".course-card.is-highlighted").forEach((c) => {
      c.classList.remove("is-highlighted");
    });
    targetEl.classList.add("is-highlighted");
    window.setTimeout(() => {
      targetEl.classList.remove("is-highlighted");
    }, 2200);
  });
});

// ==========================================================================
// Sammenligningspanel på fagkombinasjon.html (smooth utfolding)
// ==========================================================================
const compareBtn = document.getElementById("compare-toggle");
const compareDrawer = document.getElementById("compare-drawer");

if (compareBtn && compareDrawer) {
  const labelEl = compareBtn.querySelector(".compare-btn-label");
  compareBtn.addEventListener("click", () => {
    const isOpen = compareDrawer.classList.toggle("is-open");
    compareBtn.setAttribute("aria-expanded", String(isOpen));
    compareDrawer.setAttribute("aria-hidden", String(!isOpen));

    if (labelEl) {
      labelEl.setAttribute(
        "data-no",
        isOpen
          ? "Skjul sammenligning med Petroleums- og reservoarteknologi"
          : "Sammenlign med tradisjonell Petroleums- og reservoarteknologi"
      );
      labelEl.setAttribute(
        "data-en",
        isOpen
          ? "Hide comparison with Petroleum & Reservoir Engineering"
          : "Compare with traditional Petroleum & Reservoir Engineering"
      );
      const lang = root.getAttribute("lang") || "no";
      labelEl.textContent = labelEl.getAttribute(`data-${lang}`);
    }

    requestRevealUpdate();
  });

  compareDrawer.addEventListener("transitionend", () => {
    requestRevealUpdate();
  });
}

// ==========================================================================
// Instant hover-tooltip på segmentene i fordelingsbarene
// ==========================================================================
const mixSegments = document.querySelectorAll(".mix-seg[data-tip-no]");
if (mixSegments.length > 0) {
  const tooltip = document.createElement("div");
  tooltip.className = "mix-tooltip";
  tooltip.setAttribute("role", "tooltip");
  document.body.appendChild(tooltip);

  function showTip(seg) {
    const lang = root.getAttribute("lang") || "no";
    const text = seg.getAttribute(`data-tip-${lang}`) || seg.getAttribute("data-tip-no");
    if (!text) return;
    tooltip.textContent = text;
    tooltip.style.left = "50%";
    tooltip.classList.add("is-visible");
    const halfW = Math.ceil(tooltip.offsetWidth / 2) + 12;
    const rect = seg.getBoundingClientRect();
    const centerX =
      halfW * 2 >= window.innerWidth
        ? window.innerWidth / 2
        : Math.max(halfW, Math.min(window.innerWidth - halfW, rect.left + rect.width / 2));
    tooltip.style.left = `${centerX}px`;
    tooltip.style.top = `${rect.top}px`;
  }

  function hideTip() {
    tooltip.classList.remove("is-visible");
  }

  mixSegments.forEach((seg) => {
    seg.addEventListener("mouseenter", () => showTip(seg));
    seg.addEventListener("focus", () => showTip(seg));
    seg.addEventListener("mouseleave", hideTip);
    seg.addEventListener("blur", hideTip);
  });

  window.addEventListener("scroll", hideTip, { passive: true });
}

// ==========================================================================
// Inn-animasjon for fordelingsbarene når Fagkombinasjon lastes
// ==========================================================================
const animatedBars = document.querySelectorAll(".mix-bar--animate");
if (animatedBars.length > 0) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      animatedBars.forEach((bar) => bar.classList.add("is-animated"));
    });
  });
}
