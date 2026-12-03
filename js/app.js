(function () {
  "use strict";

  const STORAGE_KEY = "gift_qr_picks_v1";
  const QR_UNLOCK_KEY = "gift_qr_qr_unlocked";
  const EXPECTED_PIN_HASH = "ee00e886";
  const PRIORITY_LABELS = {
    top: "⭐ Top Pick",
    love: "💖 Would Love",
    nice: "✨ Nice Bonus"
  };
  const ACCENTS = new Set(["pink", "violet", "amber", "teal", "sky"]);

  const config = window.WISHLIST_CONFIG || {};
  const items = Array.isArray(config.items) ? config.items : [];

  const state = {
    picks: loadPicks(),
    activeModalId: null
  };

  // DOM references
  const heroBadge = document.getElementById("hero-badge");
  const heroTitle = document.getElementById("hero-title");
  const heroGreeting = document.getElementById("hero-greeting");
  const heroMeta = document.getElementById("hero-meta");
  const wishlistGrid = document.getElementById("wishlist-grid");
  const footerText = document.getElementById("footer-text");
  const pickBar = document.getElementById("pick-bar");
  const pickBarTitle = document.getElementById("pick-bar-title");
  const copyPicksBtn = document.getElementById("copy-picks-btn");
  const clearPicksBtn = document.getElementById("clear-picks-btn");

  const modalBackdrop = document.getElementById("item-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalMedia = document.getElementById("modal-media");
  const modalCategory = document.getElementById("modal-category");
  const modalPrice = document.getElementById("modal-price");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalSpecsWrap = document.getElementById("modal-specs-wrap");
  const modalSpecs = document.getElementById("modal-specs");
  const modalLink = document.getElementById("modal-link");
  const modalPickBtn = document.getElementById("modal-pick-btn");

  const openQrLink = document.getElementById("open-qr-link");
  const pinModal = document.getElementById("pin-modal");
  const pinDialog = document.getElementById("pin-dialog");
  const pinModalCloseBtn = document.getElementById("pin-modal-close");
  const pinCancelBtn = document.getElementById("pin-cancel-btn");
  const pinForm = document.getElementById("pin-form");
  const pinInput = document.getElementById("pin-input");
  const pinError = document.getElementById("pin-error");

  const toastEl = document.getElementById("toast");
  const confettiCanvas = document.getElementById("confetti-canvas");
  let toastTimer = null;

  function hashPin(pin) {
    const str = "gift-qr-pin::" + String(pin).trim();
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  function isQrUnlocked() {
    try {
      return sessionStorage.getItem(QR_UNLOCK_KEY) === "1";
    } catch (_err) {
      return false;
    }
  }

  function setQrUnlocked() {
    try {
      sessionStorage.setItem(QR_UNLOCK_KEY, "1");
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function openPinModal() {
    pinInput.value = "";
    pinError.textContent = "";
    pinError.hidden = true;
    pinModal.hidden = false;
    pinModal.classList.add("is-open");
    pinInput.focus();
  }

  function closePinModal() {
    pinModal.classList.remove("is-open");
    pinModal.hidden = true;
  }

  function triggerShake(el) {
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
  }

  function loadPicks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_err) {
      return new Set();
    }
  }

  function savePicks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(state.picks)));
    } catch (_err) {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  function isSafeHttpUrl(url) {
    if (typeof url !== "string" || !url.trim()) return false;
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch (_err) {
      return false;
    }
  }

  function getAccent(accent) {
    return ACCENTS.has(accent) ? accent : "pink";
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function renderHeader() {
    const owner = (config.ownerName || "").trim();
    const eventTitle = (config.eventTitle || "Exchange Gift Wishlist").trim();
    const badgeText = (config.badgeText || "Exchange Gift").trim();

    document.title = owner ? owner + "'s " + eventTitle : eventTitle;
    heroBadge.textContent = "🎁 " + badgeText;

    heroTitle.textContent = "";
    if (owner) {
      const ownerSpan = createEl("span", "owner-highlight", owner + "'s ");
      heroTitle.appendChild(ownerSpan);
    }
    heroTitle.appendChild(document.createTextNode(eventTitle));

    heroGreeting.textContent =
      config.greeting ||
      "Here are a few gift ideas I'd genuinely love — pick whatever suits you best!";

    heroMeta.textContent = "";
    if (config.budget) {
      heroMeta.appendChild(
        createEl("span", "meta-pill meta-pill--budget", "💰 Budget: " + config.budget)
      );
    }
    if (config.eventDate) {
      heroMeta.appendChild(
        createEl("span", "meta-pill meta-pill--date", "📅 " + config.eventDate)
      );
    }
    heroMeta.appendChild(
      createEl(
        "span",
        "meta-pill meta-pill--count",
        "✨ " + items.length + (items.length === 1 ? " Gift Idea" : " Gift Ideas")
      )
    );

    if (owner) {
      footerText.textContent = "Made for " + owner + "'s gift exchange! 🎉";
    }
  }

  function buildMediaContent(container, item) {
    container.textContent = "";
    container.className = container.id === "modal-media" ? "modal-media" : "card-media";
    container.classList.add("card-media--" + getAccent(item.accent));

    if (item.image && typeof item.image === "string" && item.image.trim()) {
      const img = document.createElement("img");
      img.className = "card-media-img";
      img.src = item.image.trim();
      img.alt = item.name || "Gift item";
      img.loading = "lazy";
      img.addEventListener("error", function () {
        img.remove();
        container.appendChild(createEl("span", "card-emoji", item.emoji || "🎁"));
      });
      container.appendChild(img);
    } else {
      container.appendChild(createEl("span", "card-emoji", item.emoji || "🎁"));
    }

    const priorityKey = item.priority && PRIORITY_LABELS[item.priority] ? item.priority : "love";
    const badge = createEl(
      "span",
      "priority-badge" + (priorityKey === "top" ? " priority-badge--top" : ""),
      PRIORITY_LABELS[priorityKey]
    );
    container.appendChild(badge);
  }

  function renderGrid() {
    wishlistGrid.textContent = "";

    if (items.length === 0) {
      const empty = createEl("div", "empty-state");
      empty.appendChild(createEl("div", "empty-state-emoji", "🎁"));
      empty.appendChild(
        createEl(
          "p",
          "",
          "No wishlist items found yet. Add items in wishlist-data.js to get started!"
        )
      );
      wishlistGrid.appendChild(empty);
      return;
    }

    items.forEach(function (item) {
      const isPicked = state.picks.has(item.id);
      const card = createEl("article", "gift-card" + (isPicked ? " is-picked" : ""));

      const media = createEl("div", "card-media");
      buildMediaContent(media, item);
      if (isPicked) {
        media.appendChild(createEl("span", "picked-ribbon", "✓ Your Pick!"));
      }
      media.addEventListener("click", function () {
        openModal(item.id);
      });
      card.appendChild(media);

      const body = createEl("div", "card-body");

      const topRow = createEl("div", "card-top-row");
      topRow.appendChild(createEl("span", "card-category", item.category || "Gift Idea"));
      if (item.price) {
        topRow.appendChild(createEl("span", "card-price", item.price));
      }
      body.appendChild(topRow);

      body.appendChild(createEl("h3", "card-title", item.name || "Untitled Gift"));
      if (item.description) {
        body.appendChild(createEl("p", "card-desc", item.description));
      }

      if (Array.isArray(item.specs) && item.specs.length > 0) {
        const specsList = createEl("ul", "card-specs");
        item.specs.slice(0, 2).forEach(function (spec) {
          specsList.appendChild(createEl("li", "", String(spec)));
        });
        body.appendChild(specsList);
      }

      const actions = createEl("div", "card-actions");

      const detailsBtn = createEl("button", "btn btn-secondary", "Details");
      detailsBtn.type = "button";
      detailsBtn.addEventListener("click", function () {
        openModal(item.id);
      });

      const pickBtn = createEl(
        "button",
        "btn btn-pick" + (isPicked ? " is-picked" : ""),
        isPicked ? "✓ Picked!" : "I'm Picking This!"
      );
      pickBtn.type = "button";
      pickBtn.setAttribute("aria-pressed", String(isPicked));
      pickBtn.addEventListener("click", function () {
        togglePick(item.id);
      });

      actions.appendChild(detailsBtn);
      actions.appendChild(pickBtn);
      body.appendChild(actions);
      card.appendChild(body);
      wishlistGrid.appendChild(card);
    });
  }

  function renderPickBar() {
    const pickedItems = items.filter(function (item) {
      return state.picks.has(item.id);
    });

    if (pickedItems.length === 0) {
      pickBar.classList.remove("is-visible");
      pickBar.setAttribute("aria-hidden", "true");
      return;
    }

    if (pickedItems.length === 1) {
      pickBarTitle.textContent = "🎁 Your Pick: " + pickedItems[0].name;
    } else {
      pickBarTitle.textContent =
        "🎁 " + pickedItems.length + " Gifts Selected: " + pickedItems.map(function (i) { return i.name; }).join(", ");
    }

    pickBar.classList.add("is-visible");
    pickBar.setAttribute("aria-hidden", "false");
  }

  function togglePick(itemId) {
    const adding = !state.picks.has(itemId);
    if (adding) {
      state.picks.add(itemId);
      launchConfetti();
      showToast("🎉 Saved as your pick!");
    } else {
      state.picks.delete(itemId);
      showToast("Removed from your picks.");
    }

    savePicks();
    renderGrid();
    renderPickBar();
    if (state.activeModalId === itemId) {
      syncModalPickButton(itemId);
    }
  }

  function syncModalPickButton(itemId) {
    const isPicked = state.picks.has(itemId);
    modalPickBtn.className = "btn btn-pick" + (isPicked ? " is-picked" : "");
    modalPickBtn.textContent = isPicked ? "✓ Picked! (Tap to Undo)" : "I'm Picking This!";
    modalPickBtn.setAttribute("aria-pressed", String(isPicked));
  }

  function openModal(itemId) {
    const item = items.find(function (entry) {
      return entry.id === itemId;
    });
    if (!item) return;

    state.activeModalId = item.id;
    buildMediaContent(modalMedia, item);
    modalCategory.textContent = item.category || "Gift Idea";
    modalPrice.textContent = item.price || "";
    modalPrice.hidden = !item.price;
    modalTitle.textContent = item.name || "Untitled Gift";
    modalDesc.textContent = item.description || "";

    modalSpecs.textContent = "";
    if (Array.isArray(item.specs) && item.specs.length > 0) {
      modalSpecsWrap.hidden = false;
      item.specs.forEach(function (spec) {
        modalSpecs.appendChild(createEl("li", "", String(spec)));
      });
    } else {
      modalSpecsWrap.hidden = true;
    }

    if (isSafeHttpUrl(item.link)) {
      modalLink.href = item.link.trim();
      modalLink.textContent = "🔗 " + (item.linkLabel || "View Reference Link");
      modalLink.hidden = false;
    } else {
      modalLink.hidden = true;
      modalLink.removeAttribute("href");
    }

    syncModalPickButton(item.id);
    modalBackdrop.hidden = false;
    modalBackdrop.classList.add("is-open");
    modalCloseBtn.focus();
  }

  function closeModal() {
    state.activeModalId = null;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.hidden = true;
  }

  function copyPickedDetails() {
    const pickedItems = items.filter(function (item) {
      return state.picks.has(item.id);
    });
    if (pickedItems.length === 0) return;

    const owner = (config.ownerName || "Exchange Gift").trim();
    const lines = ["🎁 Gift Checklist for " + owner, ""];
    pickedItems.forEach(function (item, idx) {
      lines.push(idx + 1 + ". " + item.name + (item.price ? " (" + item.price + ")" : ""));
      if (Array.isArray(item.specs)) {
        item.specs.forEach(function (s) {
          lines.push("   - " + s);
        });
      }
      if (isSafeHttpUrl(item.link)) {
        lines.push("   Link: " + item.link.trim());
      }
      lines.push("");
    });

    const text = lines.join("\n").trim();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast("📋 Copied gift details!");
        },
        function () {
          fallbackCopy(text);
        }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("📋 Copied gift details!");
    } catch (_err) {
      showToast("Could not copy automatically — please screenshot your pick!");
    }
    ta.remove();
  }

  // Lightweight 60-particle confetti burst
  function launchConfetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#FF4D79", "#7C3AED", "#FFB703", "#06D6A0", "#3B82F6"];
    const particles = [];
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight * 0.45;

    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;

      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.99;
        p.rotation += p.vr;
        p.life -= 0.016;

        if (p.life > 0) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        }
      });

      if (alive > 0) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    requestAnimationFrame(tick);
  }

  // Event listeners
  copyPicksBtn.addEventListener("click", copyPickedDetails);

  clearPicksBtn.addEventListener("click", function () {
    state.picks.clear();
    savePicks();
    renderGrid();
    renderPickBar();
    showToast("Cleared your saved picks.");
  });

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", function (event) {
    if (event.target === modalBackdrop) closeModal();
  });
  modalPickBtn.addEventListener("click", function () {
    if (state.activeModalId) togglePick(state.activeModalId);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!modalBackdrop.hidden) closeModal();
      if (pinModal && !pinModal.hidden) closePinModal();
    }
  });

  if (openQrLink) {
    openQrLink.addEventListener("click", function (event) {
      if (isQrUnlocked()) return;
      event.preventDefault();
      openPinModal();
    });
  }

  if (pinModalCloseBtn) pinModalCloseBtn.addEventListener("click", closePinModal);
  if (pinCancelBtn) pinCancelBtn.addEventListener("click", closePinModal);
  if (pinModal) {
    pinModal.addEventListener("click", function (event) {
      if (event.target === pinModal) closePinModal();
    });
  }

  if (pinForm) {
    pinForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (hashPin(pinInput.value) === EXPECTED_PIN_HASH) {
        setQrUnlocked();
        closePinModal();
        window.location.href = openQrLink ? openQrLink.getAttribute("href") || "qr.html" : "qr.html";
      } else {
        pinError.textContent = "Incorrect PIN. Please try again.";
        pinError.hidden = false;
        pinInput.value = "";
        pinInput.focus();
        triggerShake(pinDialog);
      }
    });
  }

  // Initial render
  function initWelcomeSplash() {
    const welcomeSplash = document.getElementById("welcome-splash");
    const splashImg = document.getElementById("welcome-splash-img");
    const loaderBar = document.getElementById("welcome-loader-bar");

    if (!welcomeSplash || !loaderBar) {
      document.body.classList.remove("splash-active");
      return;
    }

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const displayMs = reducedMotion ? 1600 : 2950;
    let started = false;
    let dismissed = false;

    function dismissSplash() {
      if (dismissed) return;
      dismissed = true;
      welcomeSplash.classList.add("is-hidden");
      document.body.classList.remove("splash-active");
      setTimeout(function () {
        welcomeSplash.hidden = true;
      }, 500);
    }

    function startLoader() {
      if (started) return;
      started = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          loaderBar.style.width = "100%";
        });
      });
      setTimeout(dismissSplash, displayMs);
    }

    if (splashImg && !splashImg.complete) {
      splashImg.addEventListener("load", startLoader, { once: true });
      splashImg.addEventListener("error", startLoader, { once: true });
      setTimeout(startLoader, 1200);
    } else {
      startLoader();
    }

    // Allow tapping after 1s to dismiss early if desired
    setTimeout(function () {
      welcomeSplash.addEventListener("click", dismissSplash, { once: true });
    }, 1000);
  }

  initWelcomeSplash();
  renderHeader();
  renderGrid();
  renderPickBar();
})();
