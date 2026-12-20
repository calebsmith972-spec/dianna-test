/**
 * Dianna Grantham, LCPC, LAC — Main Interactive Script
 * Zero-dependency vanilla JS for fast Core Web Vitals & WCAG 2.1 AA accessibility.
 * Handles:
 *  1. Sticky header overlay-to-solid transition
 *  2. Desktop dropdown ("drop") keyboard & click accessibility
 *  3. Mobile slide-out drawer & collapsible sub-menu
 *  4. Accessible Copy-to-Clipboard & toast notification (anti-spam replacement for tel:)
 *  5. Interactive Insurance Plan search filter
 *  6. Interactive Montana Telehealth Map (synced with county cards)
 *  7. ADA / WCAG 2.1 AA bottom accessibility widget (persisted in localStorage)
 *  8. Subtle intersection-observer scroll reveals
 *  9. Progressive Netlify form submission with inline status (no alert())
 */

document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initDesktopDropdowns();
  initMobileDrawer();
  initCopyButtons();
  initInsuranceFilter();
  initMontanaMap();
  initAccessibilityWidget();
  initScrollReveals();
  initNetlifyForm();
});

/**
 * 1. Sticky Header Transition
 * Transitions the homepage overlay header into a solid architectural bar on scroll.
 */
function initStickyHeader() {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  const isOverlayHeader = header.dataset.overlay === "true";

  const updateHeaderState = () => {
    const scrolled = window.scrollY > 40;
    header.classList.toggle("is-scrolled", scrolled);
    if (isOverlayHeader) {
      header.classList.toggle("header-overlay", !scrolled);
    }
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });
}

/**
 * 2. Desktop Navigation Dropdowns ("Drops")
 * Supports click toggling, keyboard Escape dismissal, and outside-click closing.
 */
function initDesktopDropdowns() {
  const dropdowns = Array.from(document.querySelectorAll("[data-dropdown]"));
  if (!dropdowns.length) return;

  const closeAll = (except = null) => {
    dropdowns.forEach((drop) => {
      if (drop === except) return;
      drop.classList.remove("is-open");
      const trigger = drop.querySelector("[data-dropdown-trigger]");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    });
  };

  dropdowns.forEach((drop) => {
    const trigger = drop.querySelector("[data-dropdown-trigger]");
    if (!trigger) return;

    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const willOpen = !drop.classList.contains("is-open");
      closeAll(drop);
      drop.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    // Close dropdown after selecting a destination link
    drop.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeAll());
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-dropdown]")) {
      closeAll();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAll();
    }
  });
}

/**
 * 3. Mobile Slide-Out Navigation Drawer & Sub-Menu Drop
 */
function initMobileDrawer() {
  const drawer = document.querySelector("[data-mobile-drawer]");
  const openBtn = document.querySelector("[data-mobile-open]");
  const closeBtn = document.querySelector("[data-mobile-close]");
  if (!drawer || !openBtn) return;

  const setDrawerOpen = (isOpen) => {
    drawer.classList.toggle("is-open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    openBtn.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);

    if (isOpen && closeBtn) {
      closeBtn.focus();
    } else if (!isOpen) {
      openBtn.focus();
    }
  };

  openBtn.addEventListener("click", () => setDrawerOpen(true));
  if (closeBtn) {
    closeBtn.addEventListener("click", () => setDrawerOpen(false));
  }

  // Collapsible Services sub-menu inside mobile drawer
  drawer.querySelectorAll("[data-mobile-drop]").forEach((toggle) => {
    const targetId = toggle.getAttribute("aria-controls");
    const sublist = targetId ? document.getElementById(targetId) : null;
    if (!sublist) return;

    toggle.addEventListener("click", () => {
      const willOpen = !sublist.classList.contains("is-open");
      sublist.classList.toggle("is-open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
      const symbol = toggle.querySelector("span");
      if (symbol) symbol.textContent = willOpen ? "−" : "+";
    });
  });

  // Close drawer automatically when navigating to an anchor or page
  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
  });
}

/**
 * Accessible Toast Helper (Non-intrusive replacement for browser alert())
 */
let toastTimer = null;
function showToast(message) {
  let toast = document.getElementById("site-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "site-toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

/**
 * 4. Accessible Copy-to-Clipboard (Anti-spam alternative to tel: links)
 */
function initCopyButtons() {
  const buttons = Array.from(document.querySelectorAll("[data-copy-text]"));
  if (!buttons.length) return;

  const copyFallback = (text) => {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    let succeeded = false;
    try {
      succeeded = document.execCommand("copy");
    } catch (err) {
      succeeded = false;
    }
    document.body.removeChild(temp);
    return succeeded;
  };

  buttons.forEach((btn) => {
    const originalLabel = btn.textContent.trim();

    btn.addEventListener("click", async () => {
      const text = btn.dataset.copyText || "";
      if (!text) return;

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          copied = true;
        } else {
          copied = copyFallback(text);
        }
      } catch (err) {
        copied = copyFallback(text);
      }

      if (copied) {
        btn.classList.add("is-copied");
        btn.textContent = "Copied";
        showToast(`Phone number ${text} copied to clipboard.`);
        window.setTimeout(() => {
          btn.classList.remove("is-copied");
          btn.textContent = originalLabel;
        }, 2000);
      } else {
        showToast(`Phone number: ${text}`);
      }
    });
  });
}

/**
 * 5. Interactive Insurance Network Filter
 */
function initInsuranceFilter() {
  const searchInput = document.getElementById("insurance-search");
  const list = document.getElementById("insurance-list");
  const emptyMsg = document.getElementById("insurance-empty");
  if (!searchInput || !list) return;

  const items = Array.from(list.querySelectorAll("li"));

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    items.forEach((item) => {
      const matches = item.textContent.toLowerCase().includes(query);
      item.classList.toggle("is-hidden", !matches);
      if (matches) visibleCount += 1;
    });

    if (emptyMsg) {
      emptyMsg.classList.toggle("is-visible", visibleCount === 0);
    }
  });
}

/**
 * 6. Interactive Montana Telehealth Map
 * Synchronizes keyboard-accessible map pins with county cards and live detail readout.
 */
function initMontanaMap() {
  const mapShell = document.querySelector("[data-mt-map]");
  if (!mapShell) return;

  const regions = {
    yellowstone: {
      label: "Selected Region · Practice Base",
      county: "Yellowstone County",
      cities:
        "Billings, Laurel, Lockwood — Private HIPAA video counseling, Virtual EMDR, addiction recovery & clinical evaluations.",
    },
    gallatin: {
      label: "Selected Region · Southwest Montana",
      county: "Gallatin County",
      cities:
        "Bozeman, Belgrade, Big Sky — Convenient online therapy and evaluations from home with no pass driving.",
    },
    missoula: {
      label: "Selected Region · Western Montana",
      county: "Missoula County",
      cities:
        "Missoula, Lolo, Seeley Lake — Individual, couples, trauma, and addiction telehealth care statewide.",
    },
    cascade: {
      label: "Selected Region · North-Central Montana",
      county: "Cascade County",
      cities:
        "Great Falls, Black Eagle — Dual-licensed LCPC & LAC telehealth sessions and chemical dependency evaluations.",
    },
    "silver-bow": {
      label: "Selected Region · Southwest Montana",
      county: "Silver Bow County",
      cities:
        "Butte, Walkerville — Confidential video counseling accepting Montana Medicaid and 24+ health plans.",
    },
    dawson: {
      label: "Selected Region · Eastern & Rural Montana",
      county: "Dawson County",
      cities:
        "Glendive, Richey & Rural MT — Accessible online behavioral health and evaluations without long rural commutes.",
    },
  };

  const pins = Array.from(mapShell.querySelectorAll("[data-region]"));
  const cards = Array.from(document.querySelectorAll("[data-region-card]"));
  const labelEl = mapShell.querySelector("[data-region-label]");
  const countyEl = mapShell.querySelector("[data-region-county]");
  const citiesEl = mapShell.querySelector("[data-region-cities]");

  const selectRegion = (key) => {
    const data = regions[key];
    if (!data) return;

    pins.forEach((pin) => {
      const isMatch = pin.dataset.region === key;
      pin.classList.toggle("is-active", isMatch);
      pin.setAttribute("aria-pressed", String(isMatch));
    });

    cards.forEach((card) => {
      const isMatch = card.dataset.regionCard === key;
      card.classList.toggle("is-active", isMatch);
      card.setAttribute("aria-pressed", String(isMatch));
    });

    if (labelEl) labelEl.textContent = data.label;
    if (countyEl) countyEl.textContent = data.county;
    if (citiesEl) citiesEl.textContent = data.cities;
  };

  pins.forEach((pin) => {
    pin.addEventListener("click", () => selectRegion(pin.dataset.region));
  });

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      selectRegion(card.dataset.regionCard);
    });
  });
}

/**
 * 7. ADA / WCAG 2.1 AA Bottom Accessibility Widget
 * Injects a persistent, keyboard-accessible control panel across all pages:
 * Text Size (100% / 112% / 125%), High Contrast, Underline Links,
 * Readable Spacing, Pause Animations, and Reset — saved in localStorage.
 */
function initAccessibilityWidget() {
  const STORAGE_KEY = "dg_a11y_prefs";
  const defaultPrefs = {
    textSize: "default",
    contrast: false,
    underline: false,
    readable: false,
    reduceMotion: false,
  };

  const loadPrefs = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultPrefs, ...JSON.parse(raw) } : { ...defaultPrefs };
    } catch (err) {
      return { ...defaultPrefs };
    }
  };

  const savePrefs = (prefs) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (err) {
      // Ignore storage quota or private-browsing restrictions
    }
  };

  let prefs = loadPrefs();

  const applyPrefs = (state) => {
    const root = document.documentElement;
    root.classList.toggle("a11y-text-lg", state.textSize === "lg");
    root.classList.toggle("a11y-text-xl", state.textSize === "xl");
    root.classList.toggle("a11y-contrast", Boolean(state.contrast));
    root.classList.toggle("a11y-underline", Boolean(state.underline));
    root.classList.toggle("a11y-readable", Boolean(state.readable));
    root.classList.toggle("a11y-reduce-motion", Boolean(state.reduceMotion));
  };

  applyPrefs(prefs);

  const dock = document.createElement("div");
  dock.className = "a11y-dock";
  dock.innerHTML = `
    <button
      type="button"
      class="a11y-trigger"
      id="a11y-trigger"
      aria-haspopup="dialog"
      aria-expanded="false"
      aria-controls="a11y-panel"
      aria-label="Open Accessibility Options"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="4.5" r="2"></circle>
        <path d="M5 9h14"></path>
        <path d="M12 9v5.5"></path>
        <path d="M9 21l3-6.5 3 6.5"></path>
      </svg>
      <span>Accessibility</span>
    </button>

    <div
      class="a11y-panel"
      id="a11y-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="a11y-title"
    >
      <div class="a11y-panel-head">
        <h2 class="a11y-panel-title" id="a11y-title">Accessibility Tools</h2>
        <button type="button" class="a11y-close" id="a11y-close" aria-label="Close accessibility panel">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="a11y-group" role="group" aria-label="Text size">
        <span class="a11y-group-label">Text Size</span>
        <div class="a11y-size-row">
          <button type="button" class="a11y-option-btn" data-a11y-size="default" aria-pressed="true">100%</button>
          <button type="button" class="a11y-option-btn" data-a11y-size="lg" aria-pressed="false">112%</button>
          <button type="button" class="a11y-option-btn" data-a11y-size="xl" aria-pressed="false">125%</button>
        </div>
      </div>

      <div class="a11y-group" role="group" aria-label="Display and reading preferences">
        <span class="a11y-group-label">Display &amp; Reading</span>
        <button type="button" class="a11y-option-btn" data-a11y-toggle="contrast" aria-pressed="false">
          <span>High Contrast Mode</span>
          <span class="a11y-state-pill">Off</span>
        </button>
        <button type="button" class="a11y-option-btn" data-a11y-toggle="underline" aria-pressed="false">
          <span>Underline All Links</span>
          <span class="a11y-state-pill">Off</span>
        </button>
        <button type="button" class="a11y-option-btn" data-a11y-toggle="readable" aria-pressed="false">
          <span>Readable Text &amp; Spacing</span>
          <span class="a11y-state-pill">Off</span>
        </button>
        <button type="button" class="a11y-option-btn" data-a11y-toggle="reduceMotion" aria-pressed="false">
          <span>Pause Animations</span>
          <span class="a11y-state-pill">Off</span>
        </button>
      </div>

      <button type="button" class="a11y-reset-btn" id="a11y-reset">Reset All Settings</button>

      <p class="a11y-note">
        <strong>ADA / WCAG 2.1 AA Commitment:</strong> We strive to make this website accessible to every Montanan. If you need assistance accessing any information or scheduling care, please call (406) 927-6119.
      </p>

      <div class="sr-only" id="a11y-live" role="status" aria-live="polite"></div>
    </div>
  `;

  document.body.appendChild(dock);

  const trigger = dock.querySelector("#a11y-trigger");
  const panel = dock.querySelector("#a11y-panel");
  const closeBtn = dock.querySelector("#a11y-close");
  const resetBtn = dock.querySelector("#a11y-reset");
  const liveRegion = dock.querySelector("#a11y-live");
  const sizeBtns = Array.from(dock.querySelectorAll("[data-a11y-size]"));
  const toggleBtns = Array.from(dock.querySelectorAll("[data-a11y-toggle]"));

  const announce = (msg) => {
    if (liveRegion) liveRegion.textContent = msg;
  };

  const syncButtons = () => {
    sizeBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.a11ySize === prefs.textSize));
    });
    toggleBtns.forEach((btn) => {
      const key = btn.dataset.a11yToggle;
      const active = Boolean(prefs[key]);
      btn.setAttribute("aria-pressed", String(active));
      const pill = btn.querySelector(".a11y-state-pill");
      if (pill) pill.textContent = active ? "On" : "Off";
    });
  };

  syncButtons();

  const setOpen = (isOpen) => {
    panel.classList.toggle("is-open", isOpen);
    trigger.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      closeBtn.focus();
    } else {
      trigger.focus();
    }
  };

  trigger.addEventListener("click", () => {
    setOpen(!panel.classList.contains("is-open"));
  });

  closeBtn.addEventListener("click", () => setOpen(false));

  sizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.textSize = btn.dataset.a11ySize;
      applyPrefs(prefs);
      savePrefs(prefs);
      syncButtons();
      announce(`Text size set to ${btn.textContent}.`);
    });
  });

  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.a11yToggle;
      prefs[key] = !prefs[key];
      applyPrefs(prefs);
      savePrefs(prefs);
      syncButtons();
      const label = btn.querySelector("span")?.textContent || key;
      announce(`${label} turned ${prefs[key] ? "on" : "off"}.`);
    });
  });

  resetBtn.addEventListener("click", () => {
    prefs = { ...defaultPrefs };
    applyPrefs(prefs);
    savePrefs(prefs);
    syncButtons();
    announce("All accessibility settings reset to default.");
  });

  // Add an accessible trigger inside the footer bottom bar on every page
  const footerBottom = document.querySelector(".footer-bottom span:last-child");
  if (footerBottom) {
    const sep = document.createTextNode(" · ");
    const footerBtn = document.createElement("button");
    footerBtn.type = "button";
    footerBtn.className = "footer-a11y-btn";
    footerBtn.textContent = "Accessibility Options";
    footerBtn.addEventListener("click", () => setOpen(true));
    footerBottom.appendChild(sep);
    footerBottom.appendChild(footerBtn);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) {
      setOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (
      panel.classList.contains("is-open") &&
      !dock.contains(event.target) &&
      !event.target.closest(".footer-a11y-btn")
    ) {
      panel.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    }
  });
}

/**
 * 8. Scroll Reveal Animations
 * Gracefully reveals sections on scroll while respecting reduced-motion settings.
 */
function initScrollReveals() {
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if (!revealItems.length) return;

  const prefersReduced =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-reduce-motion");

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealItems.forEach((el) => observer.observe(el));
}

/**
 * 9. Progressive Netlify Form Submission
 * Submits the general inquiry form asynchronously on Netlify with clear inline feedback.
 */
function initNetlifyForm() {
  const form = document.querySelector("form[data-netlify-ajax]");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    statusEl.className = "form-status";
    statusEl.textContent = "";

    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      const formData = new FormData(form);
      const encoded = new URLSearchParams();
      for (const [key, value] of formData.entries()) {
        encoded.append(key, String(value));
      }

      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encoded.toString(),
      });

      if (!response.ok) {
        throw new Error(`Submission returned HTTP ${response.status}`);
      }

      form.reset();
      statusEl.className = "form-status is-success";
      statusEl.textContent =
        "Thank you — your general inquiry has been sent. Dianna will follow up shortly. For clinical scheduling or confidential information, please use SimplePractice's HIPAA-compliant portal.";
    } catch (err) {
      statusEl.className = "form-status is-error";
      statusEl.textContent =
        "We could not submit the form right now. Please try again, call (406) 927-6119, or reach out directly through SimplePractice's secure contact form.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}