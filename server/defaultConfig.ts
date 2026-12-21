export interface StatItem {
  value: string;
  label: string;
  countTarget?: number | null;
  suffix?: string;
}

export interface FolderItem {
  emoji: string;
  name: string;
  isMore?: boolean;
  subtitle?: string;
}

export interface GalleryItem {
  image: string;
  title: string;
  desc: string;
  shortLabel: string;
  cropBottom?: boolean;
}

export interface AudienceItem {
  emoji: string;
  title: string;
}

export interface BenefitItem {
  title: string;
  desc: string;
}

export interface StepItem {
  title: string;
  desc: string;
}

export interface TestimonialItem {
  quote: string;
  name: string;
  meta: string;
  initials: string;
  avatarUrl?: string;
  timeAgo?: string;
  likes?: string;
  comments?: string;
}

export interface ReviewScreenshotItem {
  image: string;
  caption?: string;
}

export interface ResultItem {
  category: string;
  title: string;
  caption: string;
  image: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PricingTier {
  id: string;
  name: string;
  badge: string;
  price: string;
  oldPrice: string;
  description: string;
  features: string[];
  buttonText: string;
  checkoutUrl: string;
  highlighted: boolean;
}

export interface PolicyEntry {
  title: string;
  body: string;
  url?: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  logoPath: string;
  announcementText: string;
  supportEmail: string;
  currency: string;
  currentPrice: string;
  oldPrice: string;
  discountText: string;
  priceNote: string;
  checkoutUrl: string;
  showCountdown: boolean;
  countdownMinutes: number;
  countdownLabel: string;

  hero: {
    bundleLabel: string;
    bundleSublabel: string;
    headlinePrefix: string;
    headlineHighlight: string;
    headlineSuffix: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    badgeText: string;
    captionNote: string;
    trustBadges: string[];
    frontImage: string;
    leftImage: string;
    rightImage: string;
    peekImage: string;
  };

  stats: StatItem[];
  includedHeading: { kicker: string; title: string; subtitle: string };
  includedItems: string[];

  collectionHeading: { kicker: string; title: string; subtitle: string };
  folders: FolderItem[];

  galleryHeading: { title: string; subtitle: string };
  gallery: GalleryItem[];

  midCta: {
    title: string;
    subtitle: string;
    buttonText: string;
    note: string;
  };

  perfectForHeading: { kicker: string; title: string; subtitle: string };
  perfectFor: AudienceItem[];

  benefitsHeading: { kicker: string; title: string; subtitle: string };
  benefits: BenefitItem[];

  comparisonHeading: { kicker: string; title: string; subtitle: string };
  comparison: {
    leftTitle: string;
    leftPriceLabel: string;
    leftItems: string[];
    rightTitle: string;
    rightButtonText: string;
    rightItems: string[];
  };

  howItWorksHeading: { kicker: string; title: string; subtitle: string };
  steps: StepItem[];

  pricingSection: {
    enabled: boolean;
    kicker: string;
    title: string;
    subtitle: string;
    tiers: PricingTier[];
  };

  resultsHeading: { kicker: string; title: string; subtitle: string };
  results: ResultItem[];

  reviewsHeading: { kicker: string; title: string; subtitle: string };
  showReviewsPlaceholderNotice: boolean;
  reviewScreenshots: ReviewScreenshotItem[];
  testimonials: TestimonialItem[];

  importantNotice: {
    badge: string;
    title: string;
    lead: string;
    body: string;
    image: string;
    points: string[];
  };

  faqHeading: { kicker: string; title: string; subtitle: string };
  faqs: FaqItem[];

  finalCta: {
    title: string;
    subtitle: string;
    buttonText: string;
  };

  footer: {
    disclaimer: string;
    policies: {
      privacy: PolicyEntry;
      terms: PolicyEntry;
      refund: PolicyEntry;
      contact: PolicyEntry;
    };
  };
}

export const AVAILABLE_IMAGES: { path: string; label: string }[] = [
  { path: "/assets/aistudio/mycrochetshop_a62812ea.png", label: "Brand Logo (Lavender Yarn Ball)" },
  { path: "/assets/aistudio/image_d0b834ef.png", label: "Thousands of Crochet Patterns (Hero)" },
  { path: "/assets/aistudio/image_6298eaf6.png", label: "Toy & Amigurumi Patterns" },
  { path: "/assets/aistudio/image_decd2795.png", label: "Baby Patterns Collection" },
  { path: "/assets/aistudio/image_11e48e41.png", label: "Sea Creatures Collection" },
  { path: "/assets/aistudio/image_f0b8e12d.png", label: "Plants & Flowers Collection" },
  { path: "/assets/aistudio/image_031266bd.png", label: "Bags, Scarves & Jackets" },
  { path: "/assets/aistudio/image_d9e7fba5.png", label: "Vintage Crochet Projects" },
  { path: "/assets/aistudio/image_5a13ebc2.png", label: "Vintage Fashion & Accessories" },
  { path: "/assets/aistudio/image_164f7013.png", label: "Classic Category Index" },
  { path: "/assets/aistudio/image_90232b93.png", label: "Personal Use / Notice Artwork" },
  { path: "/src/assets/images/result_amigurumi_toys_1797811340700.jpg", label: "Result: Amigurumi & Toys" },
  { path: "/src/assets/images/result_sea_creatures_1797811338462.jpg", label: "Result: Sea Creatures" },
  { path: "/src/assets/images/result_baby_patterns_1797811340919.jpg", label: "Result: Baby Crochet" },
  { path: "/src/assets/images/result_plants_flowers_1797811342200.jpg", label: "Result: Plants & Flowers" },
  { path: "/src/assets/images/result_bags_wearables_1797811340154.jpg", label: "Result: Bags & Wearables" },
  { path: "/src/assets/images/result_dolls_vintage_1797811342542.jpg", label: "Result: Dolls & Vintage" },
  { path: "/src/assets/images/avatar_yarn_lavender_1797812761209.jpg", label: "Avatar: Lavender Yarn Ball" },
  { path: "/src/assets/images/avatar_yarn_pink_1797812761663.jpg", label: "Avatar: Pink Heart Yarn" },
  { path: "/src/assets/images/avatar_yarn_sage_1797812761886.jpg", label: "Avatar: Sage Sprout Yarn" },
  { path: "/src/assets/images/avatar_crochet_bear_1797812762191.jpg", label: "Avatar: Crochet Teddy Bear" },
  { path: "/src/assets/images/avatar_crochet_daisy_1797812762802.jpg", label: "Avatar: Daisy Granny Square" },
  { path: "/src/assets/images/avatar_crochet_teacup_1797812762335.jpg", label: "Avatar: Yarn Mug & Hook" },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: "mycrochet.shop",
  tagline: "Crochet Dreams, One Stitch at a Time",
  logoPath: "/assets/aistudio/mycrochetshop_a62812ea.png",
  announcementText: "Instant Digital Download • Lifetime Access • 20,000+ Patterns",
  supportEmail: "support@mycrochet.shop",
  currency: "USD",
  currentPrice: "$39",
  oldPrice: "$129",
  discountText: "SAVE 70%",
  priceNote: "20,000+ Patterns • One-Time Payment",
  checkoutUrl: "https://payment.mycrochet.shop/checkout/ch_MVD1-aXITHmXOM_4LdpbuQ",
  showCountdown: false,
  countdownMinutes: 45,
  countdownLabel: "Bundle offer resets in",

  hero: {
    bundleLabel: "The Ultimate Crochet Pattern Mega Bundle",
    bundleSublabel: "Digital PDF Library",
    headlinePrefix: "",
    headlineHighlight: "20,000+",
    headlineSuffix: " Crochet PDF Patterns in One Beautifully Organized Bundle",
    subheadline: "From adorable amigurumi to holiday décor, baby toys and keychains. Everything you need for handmade gifts, plush toys and your crochet business, with lifetime access.",
    primaryCta: "Get Instant Access Now",
    secondaryCta: "See What's Inside",
    badgeText: "20,000+ Patterns Inside",
    captionNote: "Instant digital download • Digital PDF files only — nothing shipped",
    trustBadges: ["Instant Download", "Lifetime Access", "Printable PDFs", "Beginner to Advanced"],
    frontImage: "/assets/aistudio/image_d0b834ef.png",
    leftImage: "/assets/aistudio/image_6298eaf6.png",
    rightImage: "/assets/aistudio/image_decd2795.png",
    peekImage: "/assets/aistudio/image_11e48e41.png",
  },

  stats: [
    { value: "20,000+", label: "PDF Patterns", countTarget: 20000, suffix: "+" },
    { value: "20+", label: "Categories", countTarget: 20, suffix: "+" },
    { value: "All Levels", label: "Beginner to Advanced", countTarget: null, suffix: "" },
    { value: "Lifetime", label: "Access", countTarget: null, suffix: "" },
  ],

  includedHeading: {
    kicker: "Everything Included",
    title: "One Massive Library, Ready to Stitch",
    subtitle: "Every favorite crochet niche packed into clean, printable PDF files you can browse anytime you want to start a new project.",
  },
  includedItems: [
    "20,000+ Crochet PDF Patterns",
    "Organized Category Library",
    "Animal Crochet Patterns",
    "Amigurumi Collection",
    "Bunny Collection",
    "Bear Collection",
    "Cat Collection",
    "Dinosaur Collection",
    "Christmas Collection",
    "Halloween Collection",
    "Valentine's Collection",
    "Keychain Patterns",
    "Granny Squares",
    "Dolls",
    "Flowers",
    "Baby Toys",
    "Sea Animals",
    "Fantasy Characters",
    "Home Decor",
    "Beginner-Friendly Projects",
    "Advanced Designs",
    "Printable PDFs",
    "Lifetime Access",
  ],

  collectionHeading: {
    kicker: "Beautifully Organized Collection",
    title: "Find Your Next Project in Seconds",
    subtitle: "Everything is neatly categorized for easy browsing and access.",
  },
  folders: [
    { emoji: "🦊", name: "Animals" },
    { emoji: "🐰", name: "Bunnies" },
    { emoji: "🧸", name: "Bears" },
    { emoji: "🐱", name: "Cats" },
    { emoji: "🦕", name: "Dinosaurs" },
    { emoji: "🎄", name: "Christmas" },
    { emoji: "🎃", name: "Halloween" },
    { emoji: "💌", name: "Valentine's" },
    { emoji: "🔑", name: "Keychains" },
    { emoji: "🌼", name: "Granny Squares" },
    { emoji: "🐙", name: "Sea Creatures" },
    { emoji: "🧶", name: "Plush Toys" },
    { emoji: "🦄", name: "Fantasy Friends" },
    { emoji: "👶", name: "Baby Crochet" },
    { emoji: "🪴", name: "Decorative Projects" },
    { emoji: "🌸", name: "Seasonal Designs" },
    { emoji: "✨", name: "…and thousands more.", isMore: true, subtitle: "20+ neatly labeled folders ready to download" },
  ],

  galleryHeading: {
    title: "Peek Inside the Pattern Packs",
    subtitle: "Click any preview card to zoom in and explore the adorable styles included in your library.",
  },
  gallery: [
    {
      image: "/assets/aistudio/image_6298eaf6.png",
      title: "Toy Patterns",
      shortLabel: "Plushies & Amigurumi",
      desc: "Giraffes, teddy bears, bunnies, foxes, elephants, lions, unicorns, dragons, dinosaurs, cats, dolls, and more.",
    },
    {
      image: "/assets/aistudio/image_decd2795.png",
      title: "Baby Patterns",
      shortLabel: "Gifts, Rattles & Blankets",
      desc: "Heirloom baby blankets, soft loveys, booties, wooden-ring rattles, stacking toys, and nursery plushies.",
    },
    {
      image: "/assets/aistudio/image_11e48e41.png",
      title: "Sea Creatures",
      shortLabel: "Ocean Friends & Plush",
      desc: "Whales, octopuses, jellyfish, sea turtles, dolphins, seahorses, seals, manta rays, crabs, and axolotls.",
    },
    {
      image: "/assets/aistudio/image_f0b8e12d.png",
      title: "Plants & Flowers",
      shortLabel: "Everlasting Home Decor",
      desc: "Hanging vines, monstera leaves, tulips, sunflowers, potted succulents, cacti, daisies, and water lilies.",
    },
    {
      image: "/assets/aistudio/image_031266bd.png",
      title: "Bags & Wearables",
      shortLabel: "Cardigans, Totes & Scarves",
      desc: "Granny square cardigans, floral market totes, sunflower purses, and cozy tasseled scarves.",
    },
    {
      image: "/assets/aistudio/image_d9e7fba5.png",
      title: "Vintage Projects",
      shortLabel: "Throws, Pillows & Decor",
      desc: "Classic floral throws, lace pillows, cozy slippers, decorative doilies, table runners, and heirloom baskets.",
    },
    {
      image: "/assets/aistudio/image_5a13ebc2.png",
      title: "Fashion & Accessories",
      shortLabel: "Shawls, Hats & Gloves",
      desc: "Timeless shawls, floral cardigans, skirts, sun hats, lace gloves, socks, and framed handbags.",
    },
    {
      image: "/assets/aistudio/image_164f7013.png",
      title: "Classic Index",
      shortLabel: "Aprons, Lace, Rugs & More",
      desc: "Aprons, baskets, bows, coasters, curtains, dolls, edging, filet crochet, jewelry, lace, rugs, shawls, slippers, socks, sweaters, and more.",
      cropBottom: true,
    },
  ],

  midCta: {
    title: "Ready to Fill Your Crochet Library Forever?",
    subtitle: "Skip the endless hunting for one pattern at a time. Grab all 20,000+ organized crochet PDFs today and start stitching within minutes.",
    buttonText: "Get Instant Access Now",
    note: "Instant Download • Printable PDFs • No Subscription Fees",
  },

  perfectForHeading: {
    kicker: "Perfect For",
    title: "Made for Every Kind of Maker",
    subtitle: "Whether you crochet for quiet evenings on the couch or craft thoughtful handmade gifts year-round, there is always a pattern waiting for you.",
  },
  perfectFor: [
    { emoji: "🧶", title: "Crochet lovers" },
    { emoji: "🎁", title: "Handmade gifts" },
    { emoji: "🛍", title: "Etsy shop owners" },
    { emoji: "🧸", title: "Plush toy makers" },
    { emoji: "👶", title: "Baby shower gifts" },
    { emoji: "🎄", title: "Holiday decorations" },
    { emoji: "🎀", title: "Home décor" },
    { emoji: "❤️", title: "Handmade business owners" },
  ],

  benefitsHeading: {
    kicker: "Why Buy This Bundle?",
    title: "Everything You Need, Without the Clutter",
    subtitle: "Thoughtfully assembled to save you time, spark creativity, and give you a lifetime of cozy projects in one download.",
  },
  benefits: [
    {
      title: "Huge Variety of Patterns",
      desc: "Never run out of ideas — explore toys, wearables, baby gifts, home decor, plants, and seasonal favorites whenever inspiration strikes.",
    },
    {
      title: "Beginner to Advanced Projects",
      desc: "Start with quick keychains and simple granny squares, then grow into detailed dolls, cardigans, and heirloom throws at your own pace.",
    },
    {
      title: "Organized Folders",
      desc: "No messy pile of random filenames. Every category is neatly sorted into labeled folders so finding your next stitch takes seconds.",
    },
    {
      title: "Saves Hours of Searching",
      desc: "Stop jumping between dozens of blogs, broken links, and scattered downloads. Your whole crochet library sits cleanly in one place.",
    },
    {
      title: "Massive Crochet Inspiration Library",
      desc: "Keep fresh gift ideas ready for birthdays, baby showers, Christmas, Halloween, and Valentine's Day all year long.",
    },
    {
      title: "Great Value Compared to Buying Individual Patterns",
      desc: "Instead of paying repeatedly for single PDFs one by one, unlock thousands of patterns together in one simple payment.",
    },
    {
      title: "Unlimited Lifetime Access",
      desc: "Save the files to your computer, tablet, or cloud storage and return to them whenever you pick up your hook — no monthly renewals.",
    },
    {
      title: "Instant Digital Download",
      desc: "No waiting for shipping or wondering where your package is. Complete checkout and download your pattern folders right away.",
    },
  ],

  comparisonHeading: {
    kicker: "Smart Value Comparison",
    title: "One Pattern at a Time vs. One Complete Bundle",
    subtitle: "See how much simpler and more affordable your crochet library becomes when everything is organized together.",
  },
  comparison: {
    leftTitle: "Buying patterns one by one",
    leftPriceLabel: "Repeated checkout fees & ",
    leftItems: [
      "Paying separately for every single PDF pattern",
      "Hours spent browsing scattered websites and shops",
      "Unorganized files mixed across email and downloads",
      "Hard to keep seasonal, baby, and toy themes together",
      "No single go-to library when you need a quick gift idea",
    ],
    rightTitle: "mycrochet.shop Mega Bundle",
    rightButtonText: "Claim the Mega Bundle Now",
    rightItems: [
      "20,000+ crochet PDF patterns in one single purchase",
      "Neatly sorted into 20+ easy-to-browse category folders",
      "Printable PDFs usable on phone, tablet, or computer",
      "Includes beginner-friendly and advanced crochet designs",
      "Instant digital download with lifetime access",
    ],
  },

  howItWorksHeading: {
    kicker: "How It Works",
    title: "Start Crocheting in 3 Simple Steps",
    subtitle: "From checkout to your very first stitch in just a couple of minutes.",
  },
  steps: [
    {
      title: 'Click "Get Instant Access"',
      desc: "Tap any button on this page to go directly to your bundle checkout page.",
    },
    {
      title: "Complete secure checkout",
      desc: "Pay once — no recurring subscription or hidden fees. Your download link is prepared right away.",
    },
    {
      title: "Download & start crocheting",
      desc: "Download your organized folders instantly, print your favorites or open on your tablet, and stitch away.",
    },
  ],

  pricingSection: {
    enabled: false,
    kicker: "Flexible Pricing Options",
    title: "Choose Your Crochet Bundle",
    subtitle: "One-time payment, instant digital download, and printable PDF patterns you keep forever.",
    tiers: [
      {
        id: "tier-starter",
        name: "Starter Amigurumi Pack",
        badge: "Great Start",
        price: "$XX",
        oldPrice: "$XXX",
        description: "A curated mini library for quick gifts, plush toys, and beginner-friendly projects.",
        features: [
          "Popular animal & amigurumi PDFs",
          "Organized starter folders",
          "Printable PDF format",
          "Instant digital download",
        ],
        buttonText: "Get Starter Pack",
        checkoutUrl: "https://payment.mycrochet.shop/checkout/ch_MVD1-aXITHmXOM_4LdpbuQ",
        highlighted: false,
      },
      {
        id: "tier-mega",
        name: "Ultimate Mega Bundle",
        badge: "Best Value",
        price: "$39",
        oldPrice: "$129",
        description: "Our complete 20,000+ crochet PDF pattern library with every category folder included.",
        features: [
          "20,000+ crochet PDF patterns",
          "All 20+ organized category folders",
          "Beginner to advanced projects",
          "Seasonal, baby, wearables & home decor",
          "Lifetime access & instant download",
        ],
        buttonText: "Get Instant Access Now",
        checkoutUrl: "https://payment.mycrochet.shop/checkout/ch_MVD1-aXITHmXOM_4LdpbuQ",
        highlighted: true,
      },
    ],
  },

  resultsHeading: {
    kicker: "Finished Projects Showcase",
    title: "Results After Using This Bundle",
    subtitle: "Browse finished crochet inspiration by category — made from cozy patterns ready to download and print.",
  },
  results: [
    {
      category: "Amigurumi & Toys",
      title: "Teddy Bear & Cream Bunny",
      caption: "Soft plush gifts stitched from the Animals & Bunny folders",
      image: "/src/assets/images/result_amigurumi_toys_1797811340700.jpg",
    },
    {
      category: "Sea Creatures",
      title: "Smiling Whale & Peach Octopus",
      caption: "Cute ocean plushies from the Sea Creatures collection",
      image: "/src/assets/images/result_sea_creatures_1797811338462.jpg",
    },
    {
      category: "Baby Crochet",
      title: "Floral Blanket, Booties & Rattle",
      caption: "Heirloom baby shower sets from the Baby Patterns folder",
      image: "/src/assets/images/result_baby_patterns_1797811340919.jpg",
    },
    {
      category: "Plants & Flowers",
      title: "Potted Sunflowers & Succulents",
      caption: "Everlasting home decor from the Flowers & Plants pack",
      image: "/src/assets/images/result_plants_flowers_1797811342200.jpg",
    },
    {
      category: "Bags & Wearables",
      title: "Granny Cardigan & Sunflower Tote",
      caption: "Statement pieces from the Bags, Scarves & Jackets folder",
      image: "/src/assets/images/result_bags_wearables_1797811340154.jpg",
    },
    {
      category: "Dolls & Vintage",
      title: "Floral Apron Doll & Lace Coasters",
      caption: "Classic keepsakes from the Dolls & Vintage collections",
      image: "/src/assets/images/result_dolls_vintage_1797811342542.jpg",
    },
  ],

  reviewsHeading: {
    kicker: "Community Social Proof",
    title: "What Makers Say About the Bundle",
    subtitle: "Screenshots from makers using the bundle — click any image to zoom in.",
  },
  showReviewsPlaceholderNotice: false,
  reviewScreenshots: [],
  testimonials: [
    {
      quote: "[Your real review here — add a genuine comment about how easy the folders are to browse and start crocheting.]",
      name: "[Customer name]",
      meta: "Placeholder card",
      initials: "CN",
      avatarUrl: "/src/assets/images/avatar_yarn_lavender_1797812761209.jpg",
      timeAgo: "[Date]",
      likes: "",
      comments: "",
    },
    {
      quote: "[Your real review here — share a customer post about their finished amigurumi toys or handmade gifts.]",
      name: "[Customer name]",
      meta: "Placeholder card",
      initials: "CN",
      avatarUrl: "/src/assets/images/avatar_crochet_bear_1797812762191.jpg",
      timeAgo: "[Date]",
      likes: "",
      comments: "",
    },
    {
      quote: "[Your real review here — highlight a genuine maker talking about printing PDFs or relaxing evening projects.]",
      name: "[Customer name]",
      meta: "Placeholder card",
      initials: "CN",
      avatarUrl: "/src/assets/images/avatar_yarn_pink_1797812761663.jpg",
      timeAgo: "[Date]",
      likes: "",
      comments: "",
    },
    {
      quote: "[Your real review here — paste a real message from a happy crocheter exploring baby patterns or blankets.]",
      name: "[Customer name]",
      meta: "Placeholder card",
      initials: "CN",
      avatarUrl: "/src/assets/images/avatar_crochet_daisy_1797812762802.jpg",
      timeAgo: "[Date]",
      likes: "",
      comments: "",
    },
    {
      quote: "[Your real review here — add authentic feedback about beginner-friendly projects or stitch variety.]",
      name: "[Customer name]",
      meta: "Placeholder card",
      initials: "CN",
      avatarUrl: "/src/assets/images/avatar_yarn_sage_1797812761886.jpg",
      timeAgo: "[Date]",
      likes: "",
      comments: "",
    },
    {
      quote: "[Your real review here — share a real quote about favorite categories like bags, flowers, or seasonal decor.]",
      name: "[Customer name]",
      meta: "Placeholder card",
      initials: "CN",
      avatarUrl: "/src/assets/images/avatar_crochet_teacup_1797812762335.jpg",
      timeAgo: "[Date]",
      likes: "",
      comments: "",
    },
  ],

  importantNotice: {
    badge: "IMPORTANT",
    title: "100% Digital Product Notice",
    lead: "This is a DIGITAL product. No physical item will be shipped. Download immediately after purchase.",
    body: "Your purchase unlocks downloadable PDF crochet patterns sorted into organized category folders. Please check the included license/terms inside your download before selling finished items or sharing files. Pattern PDFs may not be resold or redistributed.",
    image: "/assets/aistudio/image_90232b93.png",
    points: [
      "Organized folder structure ready for quick browsing",
      "Print on standard paper or view on phone, tablet, or laptop",
      "Friendly download help via support email",
    ],
  },

  faqHeading: {
    kicker: "Questions & Answers",
    title: "Frequently Asked Questions",
    subtitle: "Everything you might want to know before downloading your crochet pattern library.",
  },
  faqs: [
    {
      question: "What do I get?",
      answer: "You receive digital access to The Ultimate Crochet Pattern Mega Bundle containing 20,000+ crochet PDF patterns organized across 20+ categories — including amigurumi, animals, bunnies, bears, cats, dinosaurs, baby toys, dolls, sea creatures, flowers, plants, bags, scarves, granny squares, keychains, seasonal holidays, and home décor.",
    },
    {
      question: "How do I receive the files?",
      answer: "Right after completing secure checkout, you will receive an instant digital download link on your confirmation page and/or via email so you can save your organized pattern folders right away.",
    },
    {
      question: "Is this a physical product?",
      answer: "No — this is a 100% digital product. No physical book, yarn, or finished plush toy will be shipped to your address. You download the PDF files directly to your device.",
    },
    {
      question: "Are the patterns beginner friendly?",
      answer: "Yes! The library includes projects across every skill level — from simple beginner-friendly keychains, coasters, and granny squares to intermediate plushies and more advanced wearables and heirloom designs.",
    },
    {
      question: "Can I print the PDFs?",
      answer: "Absolutely. All patterns come in PDF format, making them easy to print at home so you can mark off your rounds and rows with a pencil while you crochet.",
    },
    {
      question: "Do I get lifetime access?",
      answer: "Yes! It is a one-time purchase with lifetime access to your downloaded files. We recommend backing up your downloaded folders to your computer or personal cloud drive for safekeeping.",
    },
    {
      question: "What devices can I use?",
      answer: "You can open the PDFs on almost any modern device — desktop computer, laptop, iPad or Android tablet, smartphone, or e-reader that supports PDF files.",
    },
    {
      question: "Are the patterns organized?",
      answer: "Yes! Patterns are neatly sorted into labeled category folders (such as Animals, Bunnies, Bears, Baby Crochet, Sea Creatures, Seasonal Holidays, Keychains, Granny Squares, and more) so you can quickly find the exact type of project you want.",
    },
    {
      question: "Can I use the patterns for my own handmade items?",
      answer: "Personal use — such as crocheting projects for yourself, family, and handmade gifts — is allowed. Because collections can include different designers and terms, please carefully check the included license/terms inside your bundle before selling any finished items or redistributing anything. Reselling, sharing, uploading, or redistributing the PDF pattern files themselves is strictly not allowed.",
    },
    {
      question: "What if I have a problem with my download?",
      answer: "No worries at all! If a link expires, a folder does not open, or you need help accessing your files, simply email us with your order details and we will gladly help you get set up.",
    },
  ],

  finalCta: {
    title: "Start Your Next Crochet Project Today",
    subtitle: "Bring home 20,000+ organized, printable crochet PDF patterns with instant digital download and lifetime access — ready whenever your yarn calls.",
    buttonText: "Get Instant Access Now",
  },

  footer: {
    disclaimer: "Digital Product Disclaimer: This listing is for downloadable PDF crochet patterns only. No physical items, finished toys, yarn, or tools will be mailed. Patterns are for personal use; please review the included license/terms before selling finished items. Reselling or redistributing the digital PDF files is not permitted.",
    policies: {
      privacy: {
        title: "Privacy Policy (Placeholder)",
        body: "Replace this placeholder with your store's real Privacy Policy explaining how checkout emails and customer support inquiries are handled. Contact: ",
      },
      terms: {
        title: "Terms & License (Placeholder)",
        body: "Replace this placeholder with your store's full Terms of Service and digital product license terms. Personal use is included; reselling or redistributing the PDF pattern files themselves is strictly prohibited. Contact: ",
      },
      refund: {
        title: "Refund Policy (Placeholder)",
        body: "Because this bundle is an instant digital download, please replace this placeholder with your official digital-goods refund policy and download-support promise. Contact: ",
      },
      contact: {
        title: "Contact mycrochet.shop",
        body: "Have a question about your crochet pattern bundle or need help downloading a folder? Reach out anytime at: ",
      },
    },
  },
};
