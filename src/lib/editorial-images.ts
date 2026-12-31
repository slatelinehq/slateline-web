export type EditorialImage = {
  src: string;
  alt: string;
};

export type EditorialPhotoCredit = {
  file: string;
  label: string;
  source: string;
  license: string;
};

const IMAGES = {
  // Biryani, Pulao & Rice
  biryani: {
    src: "/images/food/hyderabadi-biryani.webp",
    alt: "Fragrant saffron Hyderabadi dum biryani with spiced meat and rice",
  },
  muttonBiryani: {
    src: "/images/food/mutton-dum-biryani.webp",
    alt: "Classic aromatic Kolkata-style mutton biryani served warm",
  },
  mandi: {
    src: "/images/food/chicken-mandi.webp",
    alt: "Spiced Arabian rice mandi topped with roasted chicken and almonds",
  },

  // BBQ, Grills & Kebabs
  bbqGrill: {
    src: "/images/food/bbq-grill-platter.webp",
    alt: "Sizzling charcoal grilled chicken tikka platter with lime and herbs",
  },
  tandooriPlatter: {
    src: "/images/food/tandoori-platter.webp",
    alt: "Smoky charred barbecue chicken platter straight off the grill",
  },
  kebabs: {
    src: "/images/food/seekh-kebabs.webp",
    alt: "Charred seekh kebabs served fresh off the grill",
  },
  gunturChicken: {
    src: "/images/food/guntur-chicken-fry.webp",
    alt: "Crispy spiced South Indian chicken fry with curry leaves",
  },

  // South Indian & Tiffins
  dosa: {
    src: "/images/food/masala-dosa.webp",
    alt: "Crispy golden masala dosa served with coconut chutney and sambar",
  },
  gheeRoastDosa: {
    src: "/images/food/ghee-roast-dosa.webp",
    alt: "Golden crisp ghee roast dosa with accompaniments",
  },
  idliVada: {
    src: "/images/food/idli-vada.webp",
    alt: "Steamed idli with warm sambar and fresh coconut chutney",
  },
  meduVada: {
    src: "/images/food/medu-vada-sambar.webp",
    alt: "Crispy medu vada served with hot sambar and chutney",
  },
  pongalVada: {
    src: "/images/food/pongal-vada.webp",
    alt: "Comforting ghee-tempered ven pongal breakfast plate",
  },
  uttapam: {
    src: "/images/food/uttapam-chutney.webp",
    alt: "Savory thick onion uttapam served with fresh chutneys",
  },
  thali: {
    src: "/images/food/south-indian-thali.webp",
    alt: "Traditional South Indian meal served on a fresh banana leaf",
  },

  // Andhra & Coastal
  fishCurry: {
    src: "/images/food/andhra-fish-curry.webp",
    alt: "Tangy spiced coastal fish curry simmered with herbs",
  },
  prawnsFry: {
    src: "/images/food/prawns-fry-coastal.webp",
    alt: "Rich coastal masala prawns served warm",
  },

  // North Indian & Curries
  curry: {
    src: "/images/food/north-indian-curry.webp",
    alt: "Rich North Indian butter chicken curry with charred garlic naan",
  },
  butterNaanDal: {
    src: "/images/food/butter-naan-dal.webp",
    alt: "Creamy slow-simmered dal makhani served with warm naan",
  },
  paneerTikka: {
    src: "/images/food/paneer-tikka.webp",
    alt: "Charred spiced paneer tikka skewers with mint chutney",
  },
  choleBhature: {
    src: "/images/food/chole-bhature.webp",
    alt: "Puffed golden bhature served with spiced chickpea chole",
  },

  // Cafes, Coffee, Chai & Bakery
  filterCoffee: {
    src: "/images/food/filter-coffee.webp",
    alt: "Frothy South Indian filter coffee in a stainless steel tumbler and dabarah",
  },
  coldCoffee: {
    src: "/images/food/cold-coffee-cafe.webp",
    alt: "Chilled café iced coffee served in a tall glass",
  },
  cafe: {
    src: "/images/food/artisan-cafe.webp",
    alt: "Artisan café breakfast table with coffee and fresh baked pastries",
  },
  iraniChai: {
    src: "/images/food/irani-chai-bun.webp",
    alt: "Warm frothy milk chai poured into classic glass mugs",
  },
  masalaChaiKulhad: {
    src: "/images/food/masala-chai-kulhad.webp",
    alt: "Steaming masala chai served in traditional earthen kulhad cups",
  },
  bakeryPuffs: {
    src: "/images/food/bakery-puffs-biscuits.webp",
    alt: "Freshly baked golden flaky croissant pastry",
  },

  // Street Food & Rolls
  pavBhaji: {
    src: "/images/food/pav-bhaji.webp",
    alt: "Mumbai street-style buttered pav snack served with chutneys",
  },
  chaat: {
    src: "/images/food/street-chaat.webp",
    alt: "Crisp pani puri street chaat with tangy spiced water",
  },
  samosaKachori: {
    src: "/images/food/samosa-kachori.webp",
    alt: "Crispy golden Indian samosas with tangy chutney",
  },
  momosChutney: {
    src: "/images/food/momos-chutney.webp",
    alt: "Steamed momos served hot with spicy red chutney",
  },
  kathiRoll: {
    src: "/images/food/kathi-roll.webp",
    alt: "Grilled spiced kebab roll wrapped in warm flatbread",
  },

  // Continental
  pasta: {
    src: "/images/food/steak-pasta.webp",
    alt: "Creamy tomato penne pasta plated warm",
  },

  // Desserts & Mithai
  sundae: {
    src: "/images/food/fudge-sundae.webp",
    alt: "Rich chocolate fudge dessert",
  },
  gulabJamun: {
    src: "/images/food/gulab-jamun-dessert.webp",
    alt: "Soft syrup-soaked Indian mithai rasgulla",
  },
  kulfiFalooda: {
    src: "/images/food/kulfi-falooda.webp",
    alt: "Creamy pistachio kulfi dessert on a chilled plate",
  },
  sweets: {
    src: "/images/food/rajasthani-sweets.webp",
    alt: "Golden syrup-soaked Indian street sweet jalebi",
  },
} as const satisfies Record<string, EditorialImage>;

const ALL_IMAGES: EditorialImage[] = Object.values(IMAGES);

type CategoryKey =
  | "south_indian"
  | "cafe"
  | "biryani"
  | "bbq"
  | "andhra_coastal"
  | "north_indian"
  | "street_food"
  | "bakery_dessert"
  | "continental"
  | "default";

const CATEGORY_POOLS: Record<CategoryKey, EditorialImage[]> = {
  south_indian: [
    IMAGES.dosa,
    IMAGES.gheeRoastDosa,
    IMAGES.idliVada,
    IMAGES.meduVada,
    IMAGES.pongalVada,
    IMAGES.uttapam,
    IMAGES.thali,
    IMAGES.filterCoffee,
    IMAGES.masalaChaiKulhad,
    IMAGES.samosaKachori,
  ],
  cafe: [
    IMAGES.cafe,
    IMAGES.coldCoffee,
    IMAGES.filterCoffee,
    IMAGES.iraniChai,
    IMAGES.masalaChaiKulhad,
    IMAGES.bakeryPuffs,
    IMAGES.pasta,
    IMAGES.sundae,
    IMAGES.kulfiFalooda,
  ],
  biryani: [
    IMAGES.biryani,
    IMAGES.muttonBiryani,
    IMAGES.mandi,
    IMAGES.gunturChicken,
    IMAGES.bbqGrill,
    IMAGES.kebabs,
    IMAGES.curry,
    IMAGES.tandooriPlatter,
  ],
  bbq: [
    IMAGES.bbqGrill,
    IMAGES.tandooriPlatter,
    IMAGES.kebabs,
    IMAGES.mandi,
    IMAGES.paneerTikka,
    IMAGES.kathiRoll,
    IMAGES.gunturChicken,
    IMAGES.butterNaanDal,
  ],
  andhra_coastal: [
    IMAGES.thali,
    IMAGES.fishCurry,
    IMAGES.prawnsFry,
    IMAGES.gunturChicken,
    IMAGES.biryani,
    IMAGES.dosa,
    IMAGES.gheeRoastDosa,
    IMAGES.meduVada,
  ],
  north_indian: [
    IMAGES.curry,
    IMAGES.butterNaanDal,
    IMAGES.paneerTikka,
    IMAGES.choleBhature,
    IMAGES.tandooriPlatter,
    IMAGES.kebabs,
    IMAGES.samosaKachori,
    IMAGES.biryani,
  ],
  street_food: [
    IMAGES.pavBhaji,
    IMAGES.chaat,
    IMAGES.samosaKachori,
    IMAGES.momosChutney,
    IMAGES.kathiRoll,
    IMAGES.choleBhature,
    IMAGES.masalaChaiKulhad,
    IMAGES.iraniChai,
  ],
  bakery_dessert: [
    IMAGES.sundae,
    IMAGES.bakeryPuffs,
    IMAGES.gulabJamun,
    IMAGES.kulfiFalooda,
    IMAGES.sweets,
    IMAGES.cafe,
    IMAGES.coldCoffee,
    IMAGES.iraniChai,
  ],
  continental: [
    IMAGES.pasta,
    IMAGES.cafe,
    IMAGES.coldCoffee,
    IMAGES.bakeryPuffs,
    IMAGES.sundae,
    IMAGES.kathiRoll,
    IMAGES.bbqGrill,
  ],
  default: [
    IMAGES.biryani,
    IMAGES.dosa,
    IMAGES.curry,
    IMAGES.bbqGrill,
    IMAGES.idliVada,
    IMAGES.cafe,
    IMAGES.thali,
    IMAGES.kebabs,
    IMAGES.pavBhaji,
    IMAGES.butterNaanDal,
    IMAGES.muttonBiryani,
    IMAGES.paneerTikka,
  ],
};

export const EDITORIAL_PHOTO_CREDITS: EditorialPhotoCredit[] = [
  { file: "hyderabadi-biryani.webp", label: "Hyderabadi Chicken Biryani", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "mutton-dum-biryani.webp", label: "Kolkata-Style Mutton Biryani", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "bbq-grill-platter.webp", label: "Grilled Chicken Tikka Sizzling Platter", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "tandoori-platter.webp", label: "Charred Barbecue Chicken Platter", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "chicken-mandi.webp", label: "Spiced Chicken Rice (Kabsa / Mandi)", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "guntur-chicken-fry.webp", label: "Chicken 65 / Spiced Chicken Fry", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "masala-dosa.webp", label: "Masala Dosa with Sambar & Chutney", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "ghee-roast-dosa.webp", label: "Golden Ghee Roast Dosa", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "idli-vada.webp", label: "Idli, Sambar & Coconut Chutney", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "medu-vada-sambar.webp", label: "Medu Vada & Sambar", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "pongal-vada.webp", label: "Traditional Ven Pongal", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "uttapam-chutney.webp", label: "Onion Uttapam", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "south-indian-thali.webp", label: "Traditional Banana-Leaf Sadya", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "andhra-fish-curry.webp", label: "Coastal Fish Curry", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "prawns-fry-coastal.webp", label: "Spiced Coastal Prawns", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "filter-coffee.webp", label: "South Indian Filter Kaapi", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "cold-coffee-cafe.webp", label: "Iced Cold Coffee", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "irani-chai-bun.webp", label: "Classic Frothy Milk Chai", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "masala-chai-kulhad.webp", label: "Kulhad Masala Chai", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "bakery-puffs-biscuits.webp", label: "Flaky Golden Croissant Pastry", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "artisan-cafe.webp", label: "Artisan Café Breakfast", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "seekh-kebabs.webp", label: "Charred Seekh Kebabs", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "paneer-tikka.webp", label: "Charred Paneer Tikka", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "north-indian-curry.webp", label: "Butter Chicken & Butter Naan", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "butter-naan-dal.webp", label: "Dal Makhani & Naan", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "chole-bhature.webp", label: "Chole Bhature", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "pav-bhaji.webp", label: "Mumbai Street Pav", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "street-chaat.webp", label: "Pani Puri Chaat", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "samosa-kachori.webp", label: "Crispy Samosa Plate", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "momos-chutney.webp", label: "Steamed Momos & Red Chutney", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "kathi-roll.webp", label: "Grilled Kebab Wrap", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "steak-pasta.webp", label: "Penne alla Vodka Pasta", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "fudge-sundae.webp", label: "Chocolate Fudge Dessert", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "gulab-jamun-dessert.webp", label: "Rasgulla Syrup Dessert", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "kulfi-falooda.webp", label: "Pistachio Kulfi Dessert", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "rajasthani-sweets.webp", label: "Golden Jalebi", source: "Wikimedia Commons", license: "CC BY-SA" },
];

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function detectCategory(text: string): CategoryKey {
  if (/kebarbiq|bbq|grill|tandoori|kebab|kabab|tikka|shawarma|burra|gosht|mandi/.test(text))
    return "bbq";
  if (/biryani|pulao|dum|shadab|shah ghouse|bahar|bawarchi|mehfil|paradise|meridian|meghana|arsalan|pista house/.test(text))
    return "biryani";
  if (/andhra|coastal|seafood|fish|prawn|rayalaseema|vizag|visakhapatnam|subbayya|venkatadri|dharani|trishna/.test(text))
    return "andhra_coastal";
  if (/dosa|idli|vada|pongal|uttapam|upma|tiffin|south indian|udupi|vidyarthi|ctr|rameshwaram|murugan|ratna|mtr|sairam|vaishali|sangeetha|carnatic|rayar|karpagambal|saravana|chutneys|taaza|panchakattu|ram ashraya|cafe madras|ram ki bandi/.test(text))
    return "south_indian";
  if (/corner house|ice cream|sundae|fudge|brownie|cake|pastry|sweet|mithai|jalebi|gulab|rasgulla|kulfi|falooda|halwa|ghewar|rawat|lmb|lassiwala|balaram|bikanervala|bakery|kayani|subhan|karachi|bakers/.test(text))
    return "bakery_dessert";
  if (/coffee|kaapi|cafe|latte|espresso|roastery|chai|irani|tea|niloufer|nimrah|kyani|goodluck|vohuman|tapri|bedekar|third wave|big chill|truffles|concu|flurys|amethyst|brahmin|airlines|bean board|starbucks|barista|ccd/.test(text))
    return "cafe";
  if (/pav bhaji|vada pav|misal|pani puri|chaat|chat|spdp|sev puri|golgappa|bhel|samosa|kachori|momo|roll|wrap|frankie|street|fast food|bademiya|gokul|elco|dolma|kusum|sardar/.test(text))
    return "street_food";
  if (/pasta|steak|penne|pizza|burger|continental|italian|leopold|candies|wenger|german bakery|flying spaghetti/.test(text))
    return "continental";
  if (/butter chicken|curry|naan|roti|dal|paneer|chole|bhature|kulcha|rajma|mughlai|north indian|punjabi|dhaba|britannia|gulati|rajinder|empire|spice court|sita ram|karim|peter cat|6 ballygunge/.test(text))
    return "north_indian";
  return "default";
}

function pickUnused(
  pool: EditorialImage[],
  seed: string,
  usedSrcs: Set<string>
): EditorialImage {
  const start = stableHash(seed) % pool.length;
  for (let i = 0; i < pool.length; i += 1) {
    const cand = pool[(start + i) % pool.length];
    if (!usedSrcs.has(cand.src)) {
      usedSrcs.add(cand.src);
      return cand;
    }
  }
  // Pool exhausted: pick first unused image from the full 36-photo library
  const fallbackStart = stableHash(seed) % ALL_IMAGES.length;
  for (let i = 0; i < ALL_IMAGES.length; i += 1) {
    const cand = ALL_IMAGES[(fallbackStart + i) % ALL_IMAGES.length];
    if (!usedSrcs.has(cand.src)) {
      usedSrcs.add(cand.src);
      return cand;
    }
  }
  // Only reachable if > 36 items rendered in a single grid
  return pool[start];
}

export function getEditorialImageForDish(
  dishName: string,
  tags?: string[] | null,
  cuisine?: string | null
): EditorialImage {
  const text = `${dishName} ${(tags ?? []).join(" ")} ${cuisine ?? ""}`
    .trim()
    .toLowerCase();

  if (/mandi|kabsa/.test(text)) return IMAGES.mandi;
  if (/mutton.*biryani|kolkata.*biryani/.test(text)) return IMAGES.muttonBiryani;
  if (/biryani|pulao|dum/.test(text)) return IMAGES.biryani;
  if (/leg grill|bbq|platter|kebarbiq|wings/.test(text)) return IMAGES.bbqGrill;
  if (/tandoori/.test(text)) return IMAGES.tandooriPlatter;
  if (/roll|shawarma|wrap|frankie/.test(text)) return IMAGES.kathiRoll;
  if (/paneer tikka/.test(text)) return IMAGES.paneerTikka;
  if (/kebab|kabab|tikka|gosht|burra|chelo|nihari/.test(text))
    return IMAGES.kebabs;
  if (/ghee roast|benne/.test(text)) return IMAGES.gheeRoastDosa;
  if (/uttapam|utthapam/.test(text)) return IMAGES.uttapam;
  if (/dosa|pesarattu/.test(text)) return IMAGES.dosa;
  if (/medu vada|vada/.test(text) && !/vada pav/.test(text))
    return IMAGES.meduVada;
  if (/pongal/.test(text)) return IMAGES.pongalVada;
  if (/idli|upma|tiffin/.test(text)) return IMAGES.idliVada;
  if (/prawn|shrimp/.test(text)) return IMAGES.prawnsFry;
  if (/fish curry|coastal/.test(text)) return IMAGES.fishCurry;
  if (/chicken 65|chicken fry|guntur/.test(text)) return IMAGES.gunturChicken;
  if (/filter coffee|kaapi|decoction/.test(text)) return IMAGES.filterCoffee;
  if (/cold coffee|iced coffee|iced latte/.test(text)) return IMAGES.coldCoffee;
  if (/kulhad|masala chai/.test(text)) return IMAGES.masalaChaiKulhad;
  if (/chai|bun maska|osmania|irani|tea|biscuit/.test(text))
    return IMAGES.iraniChai;
  if (/croissant|puff|bakery/.test(text)) return IMAGES.bakeryPuffs;
  if (/pav bhaji|vada pav|misal|dabeli|omelette|keema pav/.test(text))
    return IMAGES.pavBhaji;
  if (/momo|dumpling/.test(text)) return IMAGES.momosChutney;
  if (/samosa|kachori/.test(text)) return IMAGES.samosaKachori;
  if (/pani puri|spdp|sev puri|chaat|chat|golgappa|bhel/.test(text))
    return IMAGES.chaat;
  if (/chole|bhature|kulcha|rajma/.test(text)) return IMAGES.choleBhature;
  if (/dal makhani|dal tadka/.test(text)) return IMAGES.butterNaanDal;
  if (/pasta|steak|penne|pizza|burger|continental/.test(text))
    return IMAGES.pasta;
  if (/dbc|chocolate|sundae|ice cream|fudge|brownie|cake/.test(text))
    return IMAGES.sundae;
  if (/kulfi|falooda/.test(text)) return IMAGES.kulfiFalooda;
  if (/gulab|rasgulla|rasmalai/.test(text)) return IMAGES.gulabJamun;
  if (/jalebi|lassi|mithai|sweet|halwa|ghewar/.test(text)) return IMAGES.sweets;
  if (/coffee|cafe|latte|espresso|roastery/.test(text)) return IMAGES.cafe;
  if (/thali|sadya|meals|banana leaf|south indian/.test(text))
    return IMAGES.thali;
  if (/butter chicken|curry|naan|roti|paneer|mughlai|north indian/.test(text))
    return IMAGES.curry;

  return IMAGES.biryani;
}

export function getEditorialImageForPlace(
  placeName: string,
  cuisine?: string | null,
  city?: string | null
): EditorialImage {
  const text = `${placeName} ${cuisine ?? ""}`.trim().toLowerCase();
  const category = detectCategory(text);
  if (category !== "default") {
    const pool = CATEGORY_POOLS[category];
    return pool[stableHash(`${placeName}:${city ?? ""}`) % pool.length];
  }
  return getEditorialImageForCity(city ?? "India");
}

export function getEditorialImageForCity(city: string): EditorialImage {
  const lower = city.trim().toLowerCase();
  if (lower.includes("hyderabad")) return IMAGES.biryani;
  if (lower.includes("bengaluru") || lower.includes("bangalore"))
    return IMAGES.gheeRoastDosa;
  if (
    lower.includes("visakhapatnam") ||
    lower.includes("vizag") ||
    lower.includes("waltair")
  )
    return IMAGES.fishCurry;
  if (lower.includes("mumbai") || lower.includes("bombay"))
    return IMAGES.pavBhaji;
  if (lower.includes("delhi")) return IMAGES.choleBhature;
  if (lower.includes("chennai") || lower.includes("madras"))
    return IMAGES.filterCoffee;
  if (lower.includes("kolkata") || lower.includes("calcutta"))
    return IMAGES.kathiRoll;
  if (lower.includes("pune") || lower.includes("poona"))
    return IMAGES.iraniChai;
  if (lower.includes("jaipur")) return IMAGES.sweets;
  return IMAGES.thali;
}

/**
 * Deterministic grid-level image deduplicator for places/spots.
 * Mutates `initialUsed` if provided so callers can enforce zero duplicates across sections.
 */
export function assignUniqueImagesForPlaces<
  T extends {
    id: string;
    name: string;
    cuisine?: string | null;
    city?: string | null;
  },
>(
  places: T[],
  realPhotoByPlaceId?: Map<string, string>,
  initialUsed?: Set<string>
): Map<string, EditorialImage> {
  const usedSrcs = initialUsed ?? new Set<string>();
  const result = new Map<string, EditorialImage>();

  for (const place of places) {
    const realUrl = realPhotoByPlaceId?.get(place.id);
    if (realUrl && realUrl.startsWith("https://")) {
      usedSrcs.add(realUrl);
      result.set(place.id, { src: realUrl, alt: place.name });
      continue;
    }

    const text = `${place.name} ${place.cuisine ?? ""}`.trim().toLowerCase();
    const category = detectCategory(text);
    const pool = CATEGORY_POOLS[category];
    const picked = pickUnused(
      pool,
      `${place.id}:${place.name}:${place.city ?? ""}`,
      usedSrcs
    );
    result.set(place.id, picked);
  }

  return result;
}

/**
 * Deterministic grid-level image deduplicator for dishes/entries/menu items.
 * Mutates `initialUsed` if provided so callers can enforce zero duplicates across sections.
 */
export function assignUniqueImagesForDishes<
  T extends {
    id: string;
    dishName: string;
    photoUrl?: string | null;
    tags?: string[] | null;
    cuisine?: string | null;
  },
>(items: T[], initialUsed?: Set<string>): Map<string, EditorialImage> {
  const usedSrcs = initialUsed ?? new Set<string>();
  const result = new Map<string, EditorialImage>();

  for (const item of items) {
    const url = item.photoUrl?.trim() || "";
    if (url.startsWith("https://")) {
      usedSrcs.add(url);
      result.set(item.id, { src: url, alt: item.dishName });
      continue;
    }

    // Prefer the seeded local photo if it isn't already taken in this screen
    if (url.startsWith("/images/food/") && !usedSrcs.has(url)) {
      usedSrcs.add(url);
      const match = ALL_IMAGES.find((img) => img.src === url);
      result.set(item.id, match ?? { src: url, alt: item.dishName });
      continue;
    }

    // Try exact dish match first if unused
    const exact = getEditorialImageForDish(
      item.dishName,
      item.tags,
      item.cuisine
    );
    if (!usedSrcs.has(exact.src)) {
      usedSrcs.add(exact.src);
      result.set(item.id, exact);
      continue;
    }

    // Otherwise pick next unused photo from the dish's category pool
    const text = `${item.dishName} ${(item.tags ?? []).join(" ")} ${
      item.cuisine ?? ""
    }`
      .trim()
      .toLowerCase();
    const pool = CATEGORY_POOLS[detectCategory(text)];
    result.set(
      item.id,
      pickUnused(pool, `${item.id}:${item.dishName}`, usedSrcs)
    );
  }

  return result;
}

/**
 * Deterministic unique image assignment for city spotlight tiles.
 */
export function assignUniqueImagesForCities(
  cities: string[],
  initialUsed?: Set<string>
): Map<string, EditorialImage> {
  const usedSrcs = initialUsed ?? new Set<string>();
  const result = new Map<string, EditorialImage>();

  for (const city of cities) {
    const preferred = getEditorialImageForCity(city);
    if (!usedSrcs.has(preferred.src)) {
      usedSrcs.add(preferred.src);
      result.set(city, preferred);
    } else {
      result.set(city, pickUnused(ALL_IMAGES, `city:${city}`, usedSrcs));
    }
  }

  return result;
}
