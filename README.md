# 🎁 Exchange Gift QR Wishlist

A lightweight, static **GitHub Pages** web app for sharing your exchange gift wishlist via QR code!  
Friends scan your QR code, browse your gift ideas with helpful color/size notes, and tap **I'm Picking This!** to save their pick privately on their own phone.

## 📁 Project Files

- `index.html` — The mobile-friendly wishlist webpage your friends see after scanning the QR code.
- `qr.html` — A built-in **QR Code Card Generator** to create, download (PNG), or print a festive gift-tag QR card.
- `wishlist-data.js` — **Edit this file** to change your name, greeting, budget, preferences, and gift items.
- `css/styles.css` — Fun & Vibrant Celebration/Party theme styling + print layout for `qr.html`.
- `js/app.js` — Filtering, item detail modal, local pick reminder (`localStorage`), copy-details checklist, and confetti animation.
- `js/qr-page.js` & `js/qrcode.js` — Offline-capable QR code generator & card exporter.

---

## 1. Preview Locally

You can open `index.html` and `qr.html` directly in any browser (no build step required), or serve the folder locally:

```bash
npx serve .
```

---

## 2. Customize Your Wishlist

Open `wishlist-data.js` in any text editor and update:
1. `ownerName`, `badgeText`, `greeting`, `budget`, and `eventDate`.
2. `preferences` (`favoriteColors`, `sizes`, `likes`, `avoid`).
3. `items` array — edit, add, or remove gifts:
   - **Photos**: Paste an `https://...` image URL into `image`, or put photos inside an `images/` folder (e.g. `images/tumbler.jpg`). Leave `image: ""` to show the colorful emoji banner.
   - **Reference links**: Paste an optional shop/product URL into `link`.

---

## 3. Publish to GitHub Pages

1. Create a new public repository on GitHub (for example, `gift-qr`).
2. Initialize git, commit, and push your files:
   ```bash
   git init
   git add .
   git commit -m "Add exchange gift wishlist"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/gift-qr.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
5. After ~1–2 minutes, your site will be live at:
   `https://YOUR-USERNAME.github.io/gift-qr/`

---

## 4. Generate & Print Your QR Code

1. Open `https://YOUR-USERNAME.github.io/gift-qr/qr.html` (or open `qr.html` locally and enter your GitHub username & repo name).
2. Customize the card headline, subtitle, and party theme.
3. Click **Download Printable Card (PNG)**, **Download QR Only (PNG)**, or **Print Card**!
