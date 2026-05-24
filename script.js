// === THEME (must run first) ===
(function initThemeEarly() {
  const stored = localStorage.getItem("aanya-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = stored || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
})();

console.log("Portfolio loaded \u2705");

// === SCROLL PROGRESS BAR ===
(function initScrollProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);

  let ticking = false;

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    bar.style.width = progress + "%";
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateProgress();
})();

// === REVEAL ON SCROLL ===
(function initReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  const observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach(function (el) {
    observer.observe(el);
  });
})();

// === NAV SHRINK ON SCROLL ===
(function initNavScroll() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;

  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();

// === ABOUT STATS COUNTERS ===
(function initStatsCounters() {
  const statsSection = document.querySelector(".about-stats");
  if (!statsSection) return;

  const numbers = statsSection.querySelectorAll(".about-stats__number");

  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-target"), 10);
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(progress * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          numbers.forEach(animateCounter);
          obs.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(statsSection);
})();

// === PAGE-LOAD SPLASH ===
(function initPageSplash() {
  const splash = document.createElement("div");
  splash.className = "page-splash";
  splash.setAttribute("aria-hidden", "true");
  splash.innerHTML = '<p class="page-splash__brand">Aanya Sharma</p>';
  document.body.appendChild(splash);

  window.setTimeout(function () {
    splash.remove();
  }, 900);
})();

// === THEME TOGGLE UI ===
(function initThemeToggle() {
  const toggle = document.querySelector(".theme-toggle");
  if (!toggle) return;

  const icon = toggle.querySelector(".theme-toggle__icon");

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function updateToggleUI(theme) {
    const isDark = theme === "dark";
    toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    if (icon) icon.textContent = isDark ? "\u2600\uFE0F" : "\uD83C\uDF19";
  }

  updateToggleUI(getTheme());

  toggle.addEventListener("click", function () {
    const next = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("aanya-theme", next);
    updateToggleUI(next);
  });
})();

// === CONTACT FORM (existing) ===
const contactForm = document.getElementById("contact-form");
const contactSuccess = document.getElementById("contact-success");

if (contactForm && contactSuccess) {
  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    // Read the four form fields so we can send them to the database.
    const formData = new FormData(contactForm);
    const full_name = formData.get("fullName");
    const email = formData.get("email");
    const subject = formData.get("subject");
    const message = formData.get("message");

    // Send the submission to Supabase and wait for the response.
    const response = await supabaseClient
      .from("form")
      .insert([{ full_name, email, subject, message }]);

    // Log the full response so we can debug in the browser console if needed.
    console.log(response);

    // If Supabase returned an error, keep the form visible and show a red error message.
    if (response.error) {
      contactSuccess.style.color = "red";
      contactSuccess.textContent = "Something went wrong. Please try again.";
      contactSuccess.classList.add("is-visible");
      return;
    }

    // On success, clear the fields, hide the form, and show the green success message.
    contactForm.reset();
    contactSuccess.style.color = "";
    contactForm.classList.add("is-hidden");
    contactSuccess.textContent =
      "\u2705 Thanks! Your message was sent. I'll reply within 24 hours.";
    contactSuccess.classList.add("is-visible");
  });
}

// === HAMBURGER MENU (existing) ===
const siteNav = document.querySelector(".site-nav");
const navToggle = document.querySelector(".site-nav__toggle");
const navMenu = document.getElementById("site-nav-menu");

if (siteNav && navToggle && navMenu) {
  navToggle.addEventListener("click", function () {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  navMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    });
  });
}

// === ADMIN INBOX (admin.html only) ===
const adminInboxGrid = document.getElementById("admin-inbox-grid");

if (adminInboxGrid) {
  const adminMessageCount = document.getElementById("admin-message-count");
  const adminUnreadOnly = document.getElementById("admin-unread-only");

  // Turn a database timestamp into a friendly relative time string.
  function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) {
      return "just now";
    }

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return minutes + (minutes === 1 ? " minute ago" : " minutes ago");
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return hours + (hours === 1 ? " hour ago" : " hours ago");
    }

    const days = Math.floor(hours / 24);
    if (days < 7) {
      return days + (days === 1 ? " day ago" : " days ago");
    }

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // Escape user text before inserting it into HTML so the page stays safe.
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Build one message card element from a database row.
  function createInboxCard(row) {
    const card = document.createElement("article");
    card.className = "inbox-card" + (row.is_read ? " is-read" : "");
    card.dataset.id = row.id;
    card.setAttribute("role", "listitem");

    const markReadButton = row.is_read
      ? ""
      : '<button type="button" class="inbox-card__mark-read btn-shine">Mark as Read</button>';

    card.innerHTML =
      '<div class="inbox-card__top">' +
      '<h3 class="inbox-card__subject">' +
      escapeHtml(row.subject) +
      "</h3>" +
      '<time class="inbox-card__time" datetime="' +
      escapeHtml(row.created_at) +
      '">' +
      escapeHtml(timeAgo(row.created_at)) +
      "</time>" +
      "</div>" +
      '<p class="inbox-card__sender">' +
      escapeHtml(row.full_name) +
      " &middot; " +
      escapeHtml(row.email) +
      "</p>" +
      '<p class="inbox-card__body">' +
      escapeHtml(row.message) +
      "</p>" +
      '<div class="inbox-card__actions">' +
      markReadButton +
      "</div>";

    return card;
  }

  // Update the toolbar counter with the total number of messages.
  function updateMessageCount(total) {
    const label = total === 1 ? "message" : "messages";
    adminMessageCount.textContent = "\uD83D\uDCEC " + total + " " + label;
  }

  // Fetch all messages from Supabase and render them newest first.
  async function loadInboxMessages() {
    const response = await supabaseClient
      .from("form")
      .select("*")
      .order("created_at", { ascending: false });

    console.log(response);

    if (response.error) {
      adminInboxGrid.innerHTML =
        '<p class="admin-toolbar__count">Could not load messages. Check the console for details.</p>';
      return;
    }

    const rows = response.data || [];
    adminInboxGrid.innerHTML = "";

    rows.forEach(function (row) {
      adminInboxGrid.appendChild(createInboxCard(row));
    });

    updateMessageCount(rows.length);
  }

  // When "Mark as Read" is clicked, update that row in Supabase and restyle the card.
  adminInboxGrid.addEventListener("click", async function (event) {
    const button = event.target.closest(".inbox-card__mark-read");
    if (!button) {
      return;
    }

    const card = button.closest(".inbox-card");
    const messageId = card.dataset.id;

    const response = await supabaseClient
      .from("form")
      .update({ is_read: true })
      .eq("id", messageId);

    console.log(response);

    if (response.error) {
      return;
    }

    card.classList.add("is-read");
  });

  // When "Unread only" is checked, hide read cards using a CSS class on the grid.
  if (adminUnreadOnly) {
    adminUnreadOnly.addEventListener("change", function () {
      adminInboxGrid.classList.toggle(
        "admin-inbox-grid--unread-only",
        adminUnreadOnly.checked
      );
    });
  }

  loadInboxMessages();
}
