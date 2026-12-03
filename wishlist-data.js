/**
 * ============================================================
 *  EXCHANGE GIFT WISHLIST CONFIGURATION
 * ============================================================
 *  Edit this file to customize your name, greeting, budget,
 *  preferences, and the gift items on your wishlist!
 *
 *  Tip: You can preview changes locally just by opening
 *  index.html in your browser.
 * ============================================================
 */

window.WISHLIST_CONFIG = {
  // Your name or nickname shown on the page & QR card
  ownerName: "Engr. Den",

  // Main page title
  eventTitle: "Exchange Gift Wishlist",

  // Small pill badge above the headline
  badgeText: "Exchange Gift 2026",

  // Friendly welcome message for whoever scanned your QR code
  greeting:
    "Uy, ikaw pala nakabunot sa'kin, boss! Salamat sa pag-scan ng QR code. Ito ang listahan ng mga trip ko — mula sa praktikal hanggang sa 'nanalo sa lotto' levels. Pili ka na lang ng swak sa budget mo, kahit ano d'yan solid na sa'kin! 👊🎁",

  // Suggested gift budget (set to "" to hide)
  budget: "",

  // Party / exchange date (set to "" to hide)
  eventDate: "December 20, 2026",

  // ==========================================================
  //  WISHLIST ITEMS
  // ==========================================================
  //  Fields per item:
  //    id:          Unique short identifier (e.g. "insulated-tumbler")
  //    name:        Gift name
  //    category:    Used for filter tabs (e.g. "Tech & Desk", "Cozy & Home")
  //    price:       Approximate price or range
  //    priority:    "top" (Top Pick!), "love" (Would Love), or "nice" (Nice Bonus)
  //    emoji:       Displayed on the card banner when no image URL is set
  //    image:       Optional photo URL or local path (e.g. "images/mug.jpg")
  //    accent:      "pink" | "violet" | "amber" | "teal" | "sky"
  //    description: Short friendly note about why you'd love it
  //    specs:       Array of helpful details (color, size, flavor, edition)
  //    link:        Optional shop/reference URL (https://...), or "" if none
  //    linkLabel:   Button text for the link (e.g. "View Reference Link")
  // ==========================================================
  items: [
    {
      id: "power-bank",
      name: "Power Bank",
      category: "Everyday Tech",
      price: "",
      priority: "top",
      emoji: "🔋",
      image:
        "https://images.pexels.com/photos/37475662/pexels-photo-37475662/free-photo-of-smartphone-charging-with-power-bank-on-wooden-surface.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
      accent: "teal",
      description:
        "Para hindi namamatayan ng phone sa gitna ng gala, laro, o biyahe. Laking tulong lalo pag 1% na lang tapos walang saksakan!",
      specs: [
        "Capacity: 10,000mAh – 20,000mAh (pang-matagalan, pwede sa flight)",
        "Fast charging: 20W / 22.5W+ na may USB-C para balik-bakbakan agad",
        "Solid na brands: Vention, Anker, Romoss, o UGREEN"
      ],
      link: "https://shopee.ph/Vention-22.5W-PowerBank-%E2%80%93-10000mAh-20000mAh-Fast-Charging-Air-Travel-Safe-4-Ports-(USB-C-Micro-USB)-Compatible-with-iPhone-16-Pro-Max-Android-i.270658839.25704188496",
      linkLabel: "View on Shopee PH"
    },
    {
      id: "camping-tent",
      name: "Camping Tent",
      category: "Outdoor & Travel",
      price: "",
      priority: "top",
      emoji: "⛺",
      image:
        "https://images.unsplash.com/photo-1631635589499-afd87d52bf64?fm=jpg&q=80&w=1200&auto=format&fit=crop",
      accent: "amber",
      description:
        "Pang-akyat ng bundok, beach camp, o tambay sa labas kasama tropa! Para may maayos na tulugan at hindi tayo lamukin sa gabi.",
      specs: [
        "Kasya: 2–3 tao (o solo lang plus buong gamit at cooler)",
        "Waterproof sana para hindi tayo abutan ng baha sa loob pag umulan",
        "Bonus: Madaling itayo — hindi yung nakaka-stress bago pa makapag-chill"
      ],
      link: "https://shopee.ph/Naturehike-2-3-People-Ultra-Light-Hiking-Tent-Outdoor-Lightweight-Camping-Rainproof-And-Sunscreen-i.198926777.20290926082",
      linkLabel: "View on Shopee PH"
    },
    {
      id: "rice-cooker",
      name: "Rice Cooker",
      category: "Home & Kitchen",
      price: "",
      priority: "top",
      emoji: "🍚",
      image:
        "https://images.unsplash.com/photo-1569641092045-f6ec23879aef?fm=jpg&q=80&w=1200&auto=format&fit=crop",
      accent: "sky",
      description:
        "Certified tito/adulting upgrade! Para laging bagong saing, sakto ang luto, at hindi na tutong ang kanin. Extra rice is life, pare!",
      specs: [
        "Laki: 1.0L – 1.8L (sakto sa 5 cups, pang-unli rice)",
        "Non-stick inner pot na may keep-warm mode para laging mainit",
        "Sample sa Shopee: Asahi RC-51 o kahit anong subok at matibay"
      ],
      link: "https://shopee.ph/Asahi-RC-51-5-Cup-Rice-Cooker-i.241101403.22265965170",
      linkLabel: "View on Shopee PH"
    },
    {
      id: "laptop",
      name: "Laptop",
      category: "Dream Tier ✨",
      price: "Php 36,000+",
      priority: "love",
      emoji: "💻",
      image:
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?fm=jpg&q=80&w=1200&auto=format&fit=crop",
      accent: "violet",
      description:
        "Kung malaki ang 13th month pay mo o tumama ka sa lotto, baka naman boss! Pang-trabaho, pang-side hustle, at pang-gaming sa gabi. Hahaha!",
      specs: [
        "Screen: 14\" – 15.6\" Full HD para malinaw sa work at games",
        "Specs: Kahit 8GB–16GB RAM at 512GB SSD, di na ako choosy",
        "Sample sa Shopee: Asus Vivobook 15 (kahit anong brand, basta brand new 😂)"
      ],
      link: "https://shopee.ph/Asus-Vivobook-X1504VA-BQ4301WSM-15.6-Full-HD-Intel-Core-3-8GB-512GB-SSD-Intel-Windows-11-Laptop-i.76498287.50769252914",
      linkLabel: "View on Shopee PH"
    },
    {
      id: "house-and-lot",
      name: "House and Lot",
      category: "Dream Tier ✨",
      price: "Php 5,000,000+",
      priority: "nice",
      emoji: "🏡",
      image:
        "https://images.unsplash.com/photo-1704457030816-6b9b08d1bb08?fm=jpg&q=80&w=1200&auto=format&fit=crop",
      accent: "pink",
      description:
        "No pressure naman pre, nagbabakasakali lang! Kahit simpleng bahay at lupa lang na may malinis na titulo at maayos na garahe. Hahaha!",
      specs: [
        "Status: Clean title at Ready for Occupancy (RFO), bitbit na lang ako ng bag",
        "Location: Flood-free sana at may garahe (para sa item #6 👀)",
        "Gift wrap: Kahit red ribbon lang sa gate, ayos na ayos na!"
      ],
      link: "https://www.lamudi.com.ph/buy/house/",
      linkLabel: "Browse on Lamudi PH"
    },
    {
      id: "byd-seal-5",
      name: "BYD Seal 5",
      category: "Dream Tier ✨",
      price: "Php 948,000+",
      priority: "nice",
      emoji: "🚗",
      image:
        "https://cdn.prod.website-files.com/679b275acc89c99e5cf128aa/6acf1bcee7ce80d9cca0dd8c_6a66145e38ad0c6d6d1b0d80_BYD%2520The%2520New%2520Seal%25205%2520DM-i%2520.webp",
      accent: "sky",
      description:
        "Tipid sa gas, angas sa daan, swabe pang-roadtrip — abot mo na lang yung susi sa exchange gift, boss! Hahaha!",
      specs: [
        "Variant: BYD Seal 5 DM-i Dynamic o Premium (kahit alin, libre ko na kape mo buong taon)",
        "Hybrid powertrain — sobrang tipid sa traffic at swabe sa roadtrip",
        "Delivery: I-park mo na lang sa labas ng venue, ako na bahala mag-drive pauwi!"
      ],
      link: "https://bydcarsphilippines.com/vehicles/new-byd-seal-5-dm-i",
      linkLabel: "View on BYD Cars PH"
    }
  ]
};
