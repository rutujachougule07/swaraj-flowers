# Swaraj Flora & Co. | Haute Floristry & Botanical Atelier 🌸

A complete, premium, modern, and fully responsive luxury flower e-commerce web application crafted with **React JS**, **Vite**, **React Router DOM**, **React Context API**, **Lucide Icons**, and custom **Normal CSS**.

Designed with an international luxury editorial aesthetic reminiscent of high-fashion floral boutiques in Paris, London, and Milan.

---

## 🎨 Luxury Brand Design System

- **Main Background:** `#FFF9F5` (Soft Alabaster / Ivory)
- **Secondary Background:** `#F5DCE2` (Parisian Blush Silk)
- **Sage Green:** `#A8B5A0` & `#6E7C66` (Garden Botanical)
- **Primary Accent:** `#B76E79` & `#9F5862` (Dusty Crimson Rose)
- **Soft Gold:** `#C5A46D` (Imperial Champagne Gold)
- **Text Primary:** `#40352F` (Deep Botanical Charcoal)
- **Pure White:** `#FFFFFF`
- **Headings:** *Cormorant Garamond* & *Playfair Display* (Editorial Serif)
- **Body & Controls:** *DM Sans*

---

## 💐 Key Modules & Features

### 1. Three-Level Haute Header & Navigation
- **Top Announcement Bar:** Rotating banners highlighting express hand-delivery, introductory promo codes (`BLOOM10`), and 7-day vase life guarantees.
- **Main Header:** Floral brand crest, live search bar with real-time dropdown product suggestions, My Account & Orders link, Wishlist badge count, and Shopping Bag drawer toggle with badge count.
- **Multi-Level Navigation:** Sticky nav with smooth dropdowns for Bouquets, Flower Boxes, Occasions, Gifts, Customized Flowers, About, and Contact.
- **Mobile Menu Drawer:** Full responsive slide-in menu for smartphone and tablet viewports.

### 2. Cinematic Asymmetric Editorial Hero Section
- Oversized typography: *"Flowers That Speak From the Heart"*
- Overlapping asymmetrical floral photography with arch-shaped containers and floating petal animations (`PetalAura`).
- Direct action buttons: *Explore Collection* and *Create Your Bouquet*.
- Key boutique statistics (100% Fresh Harvest, 7-Day Vase Longevity, 2-Hour Express Delivery, 4.9★ Rating).

### 3. Shop by Category (Arch Containers)
- 10 distinct categories with arch-shaped image cards, item counts, hover zoom animations, and direct route filtering:
  - *Rose Bouquets*
  - *Lily Bouquets*
  - *Tulip Collections*
  - *Orchid Arrangements*
  - *Mixed Flowers*
  - *Flower Baskets*
  - *Luxury Flower Boxes*
  - *Artificial Flowers*
  - *Dried Flowers*
  - *Customized Bouquets*

### 4. Bestselling Products Showcase
- 4-column desktop layout with interactive filter tabs (*All Curations*, *Bestselling Icons*, *Ecuadorian Roses*, *Velvet Hatboxes*).
- Smooth dual-image hover reveal (primary photo swaps to styled secondary perspective).
- Quick View modal, instant Add to Bag, heart Wishlist toggle, star ratings, and discount badges in Indian Rupee currency (₹).

### 5. Shop by Occasion (Asymmetric Bento-Grid)
- High-fashion photographic bento tiles:
  - *Birthday Celebrations*
  - *Anniversary Romance*
  - *Wedding & Bridal*
  - *Valentine's Day*
  - *Congratulations*
  - *Thank You & Gratitude*
  - *Mother's Day*
  - *Romantic Flowers*
  - *Get Well Soon*

### 6. Interactive "Customize Your Bouquet" Studio (`/customize`)
- Step-by-step bespoke stem builder:
  1. **Flower Cultivar & Color:** Select from Ecuadorian Roses, Oriental Lilies, Dutch Tulips, French Peonies, Orchids, Hydrangeas, and color palettes.
  2. **Bouquet Size & Stem Count:** Petite (12 stems), Signature Classic (24 stems), Grand Opulence (36 stems), Royal Imperial (50 stems).
  3. **Presentation Wrapping & Ribbon:** Parisian Blush, Eco Kraft, Silk Frosted Vellum, Imperial Sage Velvet, Haute Noir with Gold Foil, and silk/velvet ribbons.
  4. **Calligraphy Greeting Card & Note:** Embossed botanical gold, linen, or wax-sealed parchment with live character counter.
  5. **Gourmet Additions:** Artisanal Belgian Truffles, Scented Soy Candles, French Macarons, Fluted Crystal Vases.
  6. **Hand-Tied Delivery Schedule:** Date picker and time slot selection.
- **Real-Time Visual Preview:** Sticky preview card updates the arrangement image, color swatches, and calculates total price dynamically in real time.
- **Instant Add to Bag:** Adds complete bespoke configuration to cart.

### 7. Product Catalog & Filter Sidebar (`/shop`)
- Search filter, Category radio filters, Occasion filters, Flower type filters, and Price Range slider (up to ₹6,000).
- Sort dropdown (Featured, Price: Low to High, Price: High to Low, Highest Rated, Newest).
- Active filter pill badges with one-click clear.

### 8. Product Detail Page (`/product/:id`)
- High-res image gallery with thumbnail preview switcher and smooth zoom.
- PIN code delivery eligibility checker with instant validation.
- Tabbed specifications: *Stem Breakdown*, *Florist Care Protocol*, and *Fresh Guarantee*.
- Quantity picker, Add to Bag, Wishlist toggle, and related product recommendations.

### 9. Quick View Modal
- Lightbox dialog allowing rapid product inspection, stem composition review, and instant addition to cart without leaving the page.

### 10. Sliding Cart Drawer & Full Cart Page (`/cart`)
- Sliding right drawer and full cart view.
- Quantity adjustment, item removal, and subtotal calculation.
- Free Express Delivery progress meter (e.g. *"Add ₹499 more for Free Delivery"*).
- Promo code engine supporting codes like `BLOOM10` (10% off), `FLORAL500` (₹500 off), and `FREEDEL` (free shipping).

### 11. Multi-Step Checkout & Petal Celebration (`/checkout`)
- Step 1: Recipient and delivery address inputs.
- Step 2: Scheduled delivery date and preferred time slot.
- Step 3: Complimentary handwritten calligraphy note.
- Step 4: Demo payment modes (UPI Google Pay/PhonePe, Credit/Debit Card, Net Banking, Cash on Delivery).
- On submission: fires celebratory botanical & gold petal confetti (`launchFloralConfetti`) and creates a permanent demo order in `localStorage`.

### 12. Order Confirmation & Success Page (`/order-success/:orderId`)
- Celebratory confirmation screen with order ID.
- Live 4-stage delivery timeline (*Order Confirmed* → *Stem Selection* → *Florist Hand-Tying* → *Cold-Chain Transit*).
- Printable boutique receipt / invoice modal.

### 13. Customer Account & Orders Portal (`/account`)
- Order history with status tags and invoice viewing.
- Saved delivery addresses management.
- Private concierge contact details.

### 14. Wishlist (`/wishlist`), About Us (`/about`), and Contact (`/contact`)
- Saved favorites management.
- Atelier history, philosophy, and quality pillars.
- Interactive contact form, WhatsApp chat link, boutique map address, and expandable FAQ accordion.

---

## 📦 Project Structure

```
c:\SwarajFlower\
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── context/
    │   └── AppContext.jsx          # Cart, Wishlist, Orders, Search, Toast state
    ├── data/
    │   ├── products.json           # 16+ curated high-res floral arrangements
    │   ├── categories.json         # 10 botanical categories
    │   ├── occasions.json          # 9 curated celebration occasions
    │   └── customizerData.json     # Custom bouquet stems, wraps, ribbons, gifts
    ├── components/
    │   ├── AnnouncementBar.jsx     # Rotating top notification bar
    │   ├── Navbar.jsx              # 3-level navigation & live search
    │   ├── Footer.jsx              # Boutique footer, newsletter, quality badges
    │   ├── HeroSection.jsx         # Asymmetric editorial campaign hero
    │   ├── CategorySection.jsx     # Arch-shaped floral variety containers
    │   ├── BentoOccasionsSection.jsx # Asymmetric bento grid
    │   ├── ProductCard.jsx         # 4-col card with dual hover images & actions
    │   ├── QuickViewModal.jsx      # Modal quick preview dialog
    │   ├── CartDrawer.jsx          # Sliding right shopping bag drawer
    │   ├── PetalAura.jsx           # Botanical floating petal animation
    │   └── ToastNotification.jsx   # Sleek feedback toast pills
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── ShopPage.jsx
    │   ├── ProductDetailPage.jsx
    │   ├── CustomizerPage.jsx
    │   ├── CartPage.jsx
    │   ├── CheckoutPage.jsx
    │   ├── OrderSuccessPage.jsx
    │   ├── WishlistPage.jsx
    │   ├── AccountPage.jsx
    │   ├── AboutPage.jsx
    │   └── ContactPage.jsx
    ├── styles/
    │   ├── theme.css               # Color palette & typography tokens
    │   ├── header.css
    │   ├── hero.css
    │   ├── categories.css
    │   ├── products.css
    │   ├── bento.css
    │   ├── customizer.css
    │   ├── shop.css
    │   ├── product-detail.css
    │   └── cart-checkout.css
    └── utils/
        └── confetti.js             # Canvas floral petal & gold confetti celebration
```

---

## 🚀 Running the Project

1. Open a terminal in `c:\SwarajFlower`
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:5173`

To build for production:
```bash
npm run build
```
The optimized bundle will be created inside the `dist/` directory.
