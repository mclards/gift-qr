(function () {
  "use strict";

  const QR_UNLOCK_KEY = "gift_qr_qr_unlocked";
  const EXPECTED_PIN_HASH = "ee00e886";

  const THEMES = {
    pink: { start: "#FF4D79", mid: "#FF758F", end: "#7C3AED" },
    violet: { start: "#7C3AED", mid: "#4F46E5", end: "#3B82F6" },
    sunset: { start: "#FF5964", mid: "#FF924C", end: "#FFB703" },
    mint: { start: "#05B384", mid: "#06D6A0", end: "#00B4D8" }
  };

  const config = window.WISHLIST_CONFIG || {};
  const ownerName = (config.ownerName || "Your Name").trim();
  const badgeLabel = "🎁 " + (config.badgeText || "Exchange Gift").trim();

  const ghUserInput = document.getElementById("gh-username");
  const ghRepoInput = document.getElementById("gh-repo");
  const targetUrlInput = document.getElementById("target-url");
  const urlHint = document.getElementById("url-hint");
  const headlineInput = document.getElementById("card-headline");
  const subtitleInput = document.getElementById("card-subtitle");
  const themeSwatches = document.getElementById("theme-swatches");

  const giftCardEl = document.getElementById("qr-gift-card");
  const previewBadge = document.getElementById("preview-badge");
  const previewHeadline = document.getElementById("preview-headline");
  const previewSubtitle = document.getElementById("preview-subtitle");
  const previewUrl = document.getElementById("preview-url");
  const qrCanvas = document.getElementById("qr-canvas");

  const downloadCardBtn = document.getElementById("download-card-btn");
  const downloadQrBtn = document.getElementById("download-qr-btn");
  const printCardBtn = document.getElementById("print-card-btn");
  const lockQrBtn = document.getElementById("lock-qr-btn");
  const qrLockScreen = document.getElementById("qr-lock-screen");
  const qrLockCard = document.getElementById("qr-lock-card");
  const qrWorkspace = document.getElementById("qr-workspace");
  const qrPinForm = document.getElementById("qr-pin-form");
  const qrPinInput = document.getElementById("qr-pin-input");
  const qrPinError = document.getElementById("qr-pin-error");
  const toastEl = document.getElementById("toast");

  let activeTheme = "mint";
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

  function setQrUnlocked(unlocked) {
    try {
      if (unlocked) {
        sessionStorage.setItem(QR_UNLOCK_KEY, "1");
      } else {
        sessionStorage.removeItem(QR_UNLOCK_KEY);
      }
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function showUnlockedState() {
    qrLockScreen.hidden = true;
    qrWorkspace.hidden = false;
    lockQrBtn.hidden = false;
    updatePreview();
  }

  function showLockedState() {
    qrWorkspace.hidden = true;
    lockQrBtn.hidden = true;
    qrLockScreen.hidden = false;
    qrPinInput.value = "";
    qrPinError.textContent = "";
    qrPinError.hidden = true;
    qrPinInput.focus();
  }

  function triggerShake(el) {
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2500);
  }

  function initDefaults() {
    previewBadge.textContent = badgeLabel;
    headlineInput.value = ownerName + "'s Wishlist";

    const isWeb =
      window.location.protocol === "http:" || window.location.protocol === "https:";
    if (isWeb) {
      const liveUrl = new URL("./", window.location.href).href;
      targetUrlInput.value = liveUrl;
      urlHint.textContent = "Detected live URL automatically. Edit anytime if needed.";
    } else {
      targetUrlInput.value = "https://mclards.github.io/gift-qr/";
      urlHint.textContent =
        "Opened locally (file://). Once published to GitHub Pages, enter your GitHub username & repo above or paste your live https:// URL.";
    }
  }

  function buildGitHubPagesUrl() {
    const user = ghUserInput.value.trim().replace(/^@/, "");
    const repo = ghRepoInput.value.trim().replace(/^\/+|\/+$/g, "");
    if (!user) return;

    if (!repo || repo.toLowerCase() === (user + ".github.io").toLowerCase()) {
      targetUrlInput.value = "https://" + user + ".github.io/";
    } else {
      targetUrlInput.value = "https://" + user + ".github.io/" + repo + "/";
    }
    updatePreview();
  }

  function createQrMatrix(urlText) {
    const qr = window.qrcode(0, "M");
    qr.addData(urlText);
    qr.make();
    return qr;
  }

  function drawQrOnCanvas(canvas, urlText, targetSize) {
    const qr = createQrMatrix(urlText);
    const count = qr.getModuleCount();
    const quietZone = 4;
    const totalModules = count + quietZone * 2;
    const cellSize = Math.max(4, Math.floor(targetSize / totalModules));
    const finalSize = cellSize * totalModules;

    canvas.width = finalSize;
    canvas.height = finalSize;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, finalSize, finalSize);

    ctx.fillStyle = "#1E1B2E";
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(
            (col + quietZone) * cellSize,
            (row + quietZone) * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }
  }

  function updatePreview() {
    const urlText = targetUrlInput.value.trim() || "https://example.github.io/gift-qr/";
    const headline = headlineInput.value.trim() || ownerName + "'s Wishlist";
    const subtitle =
      subtitleInput.value.trim() || "Scan to see what I'd love for our exchange gift!";

    previewHeadline.textContent = headline;
    previewSubtitle.textContent = subtitle;
    previewUrl.textContent = urlText;

    try {
      drawQrOnCanvas(qrCanvas, urlText, 320);
    } catch (_err) {
      showToast("URL is too long or invalid for QR encoding.");
    }
  }

  function setTheme(themeKey) {
    if (!THEMES[themeKey]) return;
    activeTheme = themeKey;
    giftCardEl.className = "qr-gift-card qr-gift-card--" + themeKey;

    themeSwatches.querySelectorAll(".swatch-btn").forEach(function (btn) {
      const match = btn.dataset.theme === themeKey;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-checked", String(match));
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    words.forEach(function (word) {
      const next = current ? current + " " + word : word;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function triggerDownload(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadQrOnly() {
    const urlText = targetUrlInput.value.trim();
    if (!urlText) {
      showToast("Please enter a Target Wishlist URL first.");
      return;
    }
    const exportCanvas = document.createElement("canvas");
    drawQrOnCanvas(exportCanvas, urlText, 720);
    triggerDownload(exportCanvas.toDataURL("image/png"), "wishlist-qr-only.png");
    showToast("⬇️ Downloaded QR code PNG!");
  }

  function downloadPrintableCard() {
    const urlText = targetUrlInput.value.trim();
    if (!urlText) {
      showToast("Please enter a Target Wishlist URL first.");
      return;
    }

    const width = 900;
    const height = 1200;
    const cardCanvas = document.createElement("canvas");
    cardCanvas.width = width;
    cardCanvas.height = height;
    const ctx = cardCanvas.getContext("2d");

    const palette = THEMES[activeTheme] || THEMES.pink;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, palette.start);
    grad.addColorStop(0.55, palette.mid);
    grad.addColorStop(1, palette.end);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle festive background circles
    ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
    ctx.beginPath();
    ctx.arc(110, 130, 85, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(790, 1060, 110, 0, Math.PI * 2);
    ctx.fill();

    // Badge pill
    ctx.font = "700 24px 'Plus Jakarta Sans', 'Segoe UI', sans-serif";
    const badgeWidth = Math.min(540, ctx.measureText(badgeLabel).width + 64);
    const badgeX = (width - badgeWidth) / 2;
    drawRoundedRect(ctx, badgeX, 76, badgeWidth, 54, 27);
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, width / 2, 103);

    // Headline
    const headline = headlineInput.value.trim() || ownerName + "'s Wishlist";
    ctx.font = "700 56px 'Fredoka', 'Segoe UI', sans-serif";
    const headLines = wrapLines(ctx, headline, width - 140).slice(0, 2);
    let y = 195;
    headLines.forEach(function (line) {
      ctx.fillText(line, width / 2, y);
      y += 66;
    });

    // Subtitle
    const subtitle =
      subtitleInput.value.trim() || "Scan to see what I'd love for our exchange gift!";
    ctx.font = "500 28px 'Plus Jakarta Sans', 'Segoe UI', sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    const subLines = wrapLines(ctx, subtitle, width - 160).slice(0, 2);
    y += 14;
    subLines.forEach(function (line) {
      ctx.fillText(line, width / 2, y);
      y += 38;
    });

    // White QR container box
    const boxSize = 590;
    const boxX = (width - boxSize) / 2;
    const boxY = 390;
    drawRoundedRect(ctx, boxX, boxY, boxSize, boxSize, 42);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    // Draw high-res QR inside white container
    const qrExport = document.createElement("canvas");
    drawQrOnCanvas(qrExport, urlText, 510);
    const qrOffset = (boxSize - qrExport.width) / 2;
    ctx.drawImage(qrExport, boxX + qrOffset, boxY + qrOffset);

    // URL pill at bottom
    const urlBoxW = width - 140;
    const urlBoxX = 70;
    const urlBoxY = 1045;
    drawRoundedRect(ctx, urlBoxX, urlBoxY, urlBoxW, 74, 20);
    ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 22px 'Plus Jakarta Sans', 'Segoe UI', sans-serif";
    const clippedUrl = urlText.length > 56 ? urlText.slice(0, 53) + "..." : urlText;
    ctx.fillText(clippedUrl, width / 2, urlBoxY + 37);

    triggerDownload(cardCanvas.toDataURL("image/png"), "exchange-gift-qr-card.png");
    showToast("🎁 Downloaded printable QR card!");
  }

  // Wire listeners
  ghUserInput.addEventListener("input", buildGitHubPagesUrl);
  ghRepoInput.addEventListener("input", buildGitHubPagesUrl);
  targetUrlInput.addEventListener("input", updatePreview);
  headlineInput.addEventListener("input", updatePreview);
  subtitleInput.addEventListener("input", updatePreview);

  themeSwatches.querySelectorAll(".swatch-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTheme(btn.dataset.theme);
    });
  });

  downloadCardBtn.addEventListener("click", downloadPrintableCard);
  downloadQrBtn.addEventListener("click", downloadQrOnly);
  printCardBtn.addEventListener("click", function () {
    window.print();
  });

  lockQrBtn.addEventListener("click", function () {
    setQrUnlocked(false);
    showLockedState();
    showToast("🔒 QR Generator locked.");
  });

  qrPinForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (hashPin(qrPinInput.value) === EXPECTED_PIN_HASH) {
      setQrUnlocked(true);
      showUnlockedState();
    } else {
      qrPinError.textContent = "Incorrect PIN. Please try again.";
      qrPinError.hidden = false;
      qrPinInput.value = "";
      qrPinInput.focus();
      triggerShake(qrLockCard);
    }
  });

  initDefaults();
  if (isQrUnlocked()) {
    showUnlockedState();
  } else {
    showLockedState();
  }
})();
