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
  // Biryani, Pulao & Rice (4 distinct)
  biryani: {
    src: "/images/food/hyderabadi-biryani.webp",
    alt: "Fragrant saffron Hyderabadi dum biryani with green cardamom",
  },
  chickenDumBiryani: {
    src: "/images/food/chicken-dum-biryani.webp",
    alt: "Spiced chicken dum biryani plated with raita, salan, and lime",
  },
  muttonBiryani: {
    src: "/images/food/mutton-dum-biryani.webp",
    alt: "Classic Kolkata-style mutton dum biryani with egg and potato",
  },
  berryPulao: {
    src: "/images/food/berry-pulao.webp",
    alt: "Aromatic mutton berry pulao rice garnished with dark berries and carrots",
  },
  mandi: {
    src: "/images/food/chicken-mandi.webp",
    alt: "Spiced Arabian chicken mandi rice topped with roasted chicken and almonds",
  },

  // BBQ, Grills, Tandoori & Kebabs (6 distinct)
  bbqGrill: {
    src: "/images/food/bbq-grill-platter.webp",
    alt: "Sizzling charcoal grilled chicken platter on a cast-iron skillet",
  },
  tandooriPlatter: {
    src: "/images/food/tandoori-platter.webp",
    alt: "Smoky glazed barbecue chicken straight off the charcoal grill",
  },
  tandooriChicken: {
    src: "/images/food/tandoori-chicken.webp",
    alt: "Assorted Indian tandoori grill platter with tikka, tangdi, and seekh kebabs",
  },
  kebabs: {
    src: "/images/food/seekh-kebabs.webp",
    alt: "Charred sizzling seekh kebabs served with onions and green chilies",
  },
  cheloKebab: {
    src: "/images/food/chelo-kebab.webp",
    alt: "Classic chelo kebab with mutton seekh, chicken tikka, saffron rice, and charred tomato",
  },
  gunturChicken: {
    src: "/images/food/guntur-chicken-fry.webp",
    alt: "Crispy spiced South Indian chicken fry",
  },

  // Dosas (4 distinct, all vegetarian)
  masalaDosa: {
    src: "/images/food/masala-dosa.webp",
    alt: "Crispy golden rolled masala dosa on a banana leaf with sambar and chutney",
  },
  gheeRoastDosa: {
    src: "/images/food/ghee-roast-dosa.webp",
    alt: "Golden crisp cone ghee roast dosa with sambar and coconut chutney",
  },
  benneDosa: {
    src: "/images/food/benne-dosa.webp",
    alt: "Crisp golden buttered benne masala dosa with fresh coconut chutney",
  },
  ragiDosa: {
    src: "/images/food/ragi-dosa.webp",
    alt: "Lacy crisp golden dosa served with coconut chutney and warm sambar",
  },

  // Idli, Vada, Pongal, Uttapam & Thali (7 distinct, all vegetarian)
  idliVada: {
    src: "/images/food/idli-vada.webp",
    alt: "Soft steamed idli served with warm sambar and coconut chutney",
  },
  gheePodiIdli: {
    src: "/images/food/ghee-podi-idli.webp",
    alt: "Platter of steamed South Indian idlis with fresh chutney and bowls of sambar",
  },
  sambarIdli: {
    src: "/images/food/sambar-idli.webp",
    alt: "Warm sambar idli soaked in spiced lentil stew with coconut chutney",
  },
  meduVada: {
    src: "/images/food/medu-vada-sambar.webp",
    alt: "Crispy golden medu vada fritters",
  },
  pongalVada: {
    src: "/images/food/pongal-vada.webp",
    alt: "Comforting ghee-tempered ven pongal topped with cashews and curry leaves",
  },
  uttapam: {
    src: "/images/food/uttapam-chutney.webp",
    alt: "Savory thick onion and tomato uttapam served on a banana leaf",
  },
  thali: {
    src: "/images/food/south-indian-thali.webp",
    alt: "Traditional South Indian vegetarian meal served on a fresh banana leaf",
  },

  // Andhra & Coastal Seafood (non-veg)
  fishCurry: {
    src: "/images/food/andhra-fish-curry.webp",
    alt: "Tangy spiced coastal fish curry simmered in aromatic gravy",
  },
  prawnsFry: {
    src: "/images/food/prawns-fry-coastal.webp",
    alt: "Rich spiced coastal masala prawns served warm",
  },

  // North Indian & Curries
  curry: {
    src: "/images/food/north-indian-curry.webp",
    alt: "Rich North Indian butter chicken curry with charred garlic naan",
  },
  butterNaanDal: {
    src: "/images/food/butter-naan-dal.webp",
    alt: "Creamy slow-simmered dal makhani served with steamed rice",
  },
  paneerTikka: {
    src: "/images/food/paneer-tikka.webp",
    alt: "Charred spiced paneer tikka skewers with capsicum and onion salad",
  },
  choleBhature: {
    src: "/images/food/chole-bhature.webp",
    alt: "Puffed golden bhature served with spiced chickpea chole",
  },

  // Cafes, Coffee, Chai & Bakery (all vegetarian)
  filterCoffee: {
    src: "/images/food/filter-coffee.webp",
    alt: "Frothy South Indian filter coffee in a stainless steel tumbler and dabarah",
  },
  coldCoffee: {
    src: "/images/food/cold-coffee-cafe.webp",
    alt: "Chilled frothy café cold coffee served in a tall glass",
  },
  cafe: {
    src: "/images/food/artisan-cafe.webp",
    alt: "Artisan café table with hot coffee and a freshly baked croissant",
  },
  iraniChai: {
    src: "/images/food/irani-chai-bun.webp",
    alt: "Warm frothy Irani milk chai poured into classic glass mugs",
  },
  masalaChaiKulhad: {
    src: "/images/food/masala-chai-kulhad.webp",
    alt: "Steaming masala chai served in a traditional earthen kulhad cup",
  },
  bakeryPuffs: {
    src: "/images/food/bakery-puffs-biscuits.webp",
    alt: "Freshly baked golden flaky croissant pastry",
  },

  // Street Food, Chaats & Rolls
  pavBhaji: {
    src: "/images/food/pav-bhaji.webp",
    alt: "Mumbai street-style buttered pav bhaji topped with cilantro and onions",
  },
  vadaPav: {
    src: "/images/food/vada-pav.webp",
    alt: "Crispy Mumbai vada pav served with fried green chili and chutney",
  },
  chaat: {
    src: "/images/food/street-chaat.webp",
    alt: "Crisp pani puri street chaat served with mint and tamarind water",
  },
  spdpChaat: {
    src: "/images/food/spdp-chaat.webp",
    alt: "Loaded dahi sev puri chaat topped with curd, sev, and pomegranate",
  },
  samosaKachori: {
    src: "/images/food/samosa-kachori.webp",
    alt: "Plate of crispy golden triangle samosas",
  },
  kachori: {
    src: "/images/food/kachori.webp",
    alt: "Flaky golden Rajasthani kachoris served with mint and tamarind chutneys",
  },
  momosChutney: {
    src: "/images/food/momos-chutney.webp",
    alt: "Steamed momos served hot with two spicy dipping chutneys",
  },
  kathiRoll: {
    src: "/images/food/kathi-roll.webp",
    alt: "Grilled spiced kebab kathi roll served with pickled red onions and lime",
  },

  // Breakfast & Eggs
  omelette: {
    src: "/images/food/masala-omelette.webp",
    alt: "Golden folded cheese and herb omelette plated warm",
  },

  // Continental
  pasta: {
    src: "/images/food/steak-pasta.webp",
    alt: "Creamy tomato penne alla vodka pasta topped with grated cheese",
  },

  // Desserts & Mithai (all vegetarian)
  sundae: {
    src: "/images/food/fudge-sundae.webp",
    alt: "Rich chocolate fudge brownie and ice cream sundae drizzled with chocolate sauce",
  },
  gulabJamun: {
    src: "/images/food/gulab-jamun.webp",
    alt: "Golden syrup-soaked gulab jamun mithai",
  },
  rasgulla: {
    src: "/images/food/gulab-jamun-dessert.webp",
    alt: "Soft syrup-soaked rasgulla served in a ceramic bowl",
  },
  kulfiFalooda: {
    src: "/images/food/kulfi-falooda.webp",
    alt: "Creamy matka kulfi topped with chopped pistachios",
  },
  sweets: {
    src: "/images/food/rajasthani-sweets.webp",
    alt: "Golden syrup-soaked crispy Indian jalebi",
  },
} as const satisfies Record<string, EditorialImage>;

const ALL_IMAGES: EditorialImage[] = Object.values(IMAGES);

/**
 * Photos depicting meat, poultry, fish, seafood, or eggs.
 * MUST NEVER be assigned to vegetarian dishes or pure-veg restaurants.
 */
const NON_VEG_SRCS = new Set<string>([
  IMAGES.biryani.src,
  IMAGES.chickenDumBiryani.src,
  IMAGES.muttonBiryani.src,
  IMAGES.berryPulao.src,
  IMAGES.mandi.src,
  IMAGES.bbqGrill.src,
  IMAGES.tandooriPlatter.src,
  IMAGES.tandooriChicken.src,
  IMAGES.kebabs.src,
  IMAGES.cheloKebab.src,
  IMAGES.gunturChicken.src,
  IMAGES.kathiRoll.src,
  IMAGES.fishCurry.src,
  IMAGES.prawnsFry.src,
  IMAGES.curry.src, // butter chicken
  IMAGES.omelette.src,
]);

export function isNonVegImageSrc(src?: string | null): boolean {
  if (!src) return false;
  const normalized = src.trim().split("?")[0].toLowerCase();
  if (!normalized) return false;
  return NON_VEG_SRCS.has(normalized);
}

const NON_VEG_WORD_RE =
  /\b(chicken|mutton|lamb|goat|gosht|beef|pork|bacon|ham|pepperoni|salami|fish|prawn|prawns|shrimp|crab|lobster|squid|seafood|egg|eggs|omelette|omlet|bhurji|kebab|kabab|shawarma|mandi|haleem|nihari|paya|keema|kheema|seekh|galouti|burra|leg\s+grill|wings|drumstick|steak|meat|non-veg|non\s+veg|nonveg|military\s+hotel|berry\s+pulao)\b/i;

const VEG_BIRYANI_QUALIFIER_RE =
  /\b(veg|vegetarian|paneer|mushroom|soya|subz|jackfruit|kathal|vegetable)\b/i;

export function isNonVegText(text?: string | null): boolean {
  if (!text) return false;
  const normalized = text.trim();
  if (!normalized) return false;
  if (NON_VEG_WORD_RE.test(normalized)) return true;
  if (/\bbiryani\b/i.test(normalized) && !VEG_BIRYANI_QUALIFIER_RE.test(normalized)) {
    return true;
  }
  return false;
}

export function isVegSafePlace(place: {
  name?: string | null;
  cuisine?: string | null;
}): boolean {
  if (isNonVegText(place.name)) return false;
  if (isNonVegText(place.cuisine)) return false;
  return true;
}

export function isVegSafeEntry(entry: {
  review?: string | null;
  food?: {
    dish_name?: string | null;
    photo_url?: string | null;
    tags?: string[] | null;
    place?: {
      name?: string | null;
      cuisine?: string | null;
    } | null;
  } | null;
}): boolean {
  const food = entry.food;
  if (!food) return !isNonVegText(entry.review);
  if (isNonVegImageSrc(food.photo_url)) return false;
  if (isNonVegText(food.dish_name)) return false;
  if (isNonVegText((food.tags ?? []).join(" "))) return false;
  if (isNonVegText(entry.review)) return false;
  if (food.place && !isVegSafePlace(food.place)) return false;
  return true;
}

type PoolKey =
  | "dosa"
  | "idli_vada"
  | "pongal"
  | "uttapam"
  | "south_indian_thali"
  | "biryani"
  | "biryani_veg"
  | "mandi"
  | "bbq_grill"
  | "kebab_tandoor"
  | "north_indian_curry"
  | "paneer_veg_north"
  | "chole_bhature"
  | "pav_bhaji"
  | "vada_pav"
  | "chaat_samosa"
  | "kachori"
  | "momos"
  | "kathi_roll"
  | "coastal_seafood"
  | "filter_coffee"
  | "chai_bakery"
  | "cafe_coffee"
  | "omelette"
  | "ice_cream_sundae"
  | "indian_sweets"
  | "continental_pasta"
  | "south_indian_veg"
  | "default_veg"
  | "default";

/**
 * Strict, narrow, food-accurate pools.
 * Deduplication NEVER crosses outside the assigned pool.
 */
const STRICT_POOLS: Record<PoolKey, EditorialImage[]> = {
  dosa: [
    IMAGES.masalaDosa,
    IMAGES.benneDosa,
    IMAGES.gheeRoastDosa,
    IMAGES.ragiDosa,
  ],
  idli_vada: [
    IMAGES.gheePodiIdli,
    IMAGES.idliVada,
    IMAGES.sambarIdli,
    IMAGES.meduVada,
  ],
  pongal: [IMAGES.pongalVada],
  uttapam: [IMAGES.uttapam],
  south_indian_thali: [IMAGES.thali],
  south_indian_veg: [
    IMAGES.masalaDosa,
    IMAGES.benneDosa,
    IMAGES.gheeRoastDosa,
    IMAGES.ragiDosa,
    IMAGES.gheePodiIdli,
    IMAGES.idliVada,
    IMAGES.sambarIdli,
    IMAGES.meduVada,
    IMAGES.pongalVada,
    IMAGES.uttapam,
    IMAGES.thali,
    IMAGES.filterCoffee,
  ],
  biryani: [
    IMAGES.biryani,
    IMAGES.chickenDumBiryani,
    IMAGES.muttonBiryani,
    IMAGES.berryPulao,
  ],
  biryani_veg: [IMAGES.thali, IMAGES.butterNaanDal, IMAGES.paneerTikka],
  mandi: [IMAGES.mandi],
  bbq_grill: [IMAGES.bbqGrill, IMAGES.tandooriPlatter, IMAGES.tandooriChicken],
  kebab_tandoor: [
    IMAGES.kebabs,
    IMAGES.cheloKebab,
    IMAGES.tandooriChicken,
    IMAGES.bbqGrill,
  ],
  north_indian_curry: [
    IMAGES.curry,
    IMAGES.butterNaanDal,
    IMAGES.paneerTikka,
    IMAGES.choleBhature,
  ],
  paneer_veg_north: [
    IMAGES.paneerTikka,
    IMAGES.butterNaanDal,
    IMAGES.choleBhature,
  ],
  chole_bhature: [IMAGES.choleBhature],
  pav_bhaji: [IMAGES.pavBhaji],
  vada_pav: [IMAGES.vadaPav],
  chaat_samosa: [
    IMAGES.chaat,
    IMAGES.spdpChaat,
    IMAGES.samosaKachori,
    IMAGES.kachori,
  ],
  kachori: [IMAGES.kachori, IMAGES.samosaKachori],
  momos: [IMAGES.momosChutney],
  kathi_roll: [IMAGES.kathiRoll],
  coastal_seafood: [IMAGES.fishCurry, IMAGES.prawnsFry, IMAGES.gunturChicken],
  filter_coffee: [IMAGES.filterCoffee],
  chai_bakery: [
    IMAGES.iraniChai,
    IMAGES.masalaChaiKulhad,
    IMAGES.bakeryPuffs,
    IMAGES.cafe,
  ],
  cafe_coffee: [
    IMAGES.coldCoffee,
    IMAGES.cafe,
    IMAGES.filterCoffee,
    IMAGES.bakeryPuffs,
    IMAGES.iraniChai,
  ],
  omelette: [IMAGES.omelette],
  ice_cream_sundae: [IMAGES.sundae, IMAGES.kulfiFalooda],
  indian_sweets: [
    IMAGES.sweets,
    IMAGES.rasgulla,
    IMAGES.kulfiFalooda,
    IMAGES.gulabJamun,
  ],
  continental_pasta: [IMAGES.pasta],
  default_veg: [
    IMAGES.masalaDosa,
    IMAGES.benneDosa,
    IMAGES.gheeRoastDosa,
    IMAGES.idliVada,
    IMAGES.paneerTikka,
    IMAGES.choleBhature,
    IMAGES.butterNaanDal,
    IMAGES.pavBhaji,
    IMAGES.chaat,
    IMAGES.thali,
    IMAGES.cafe,
    IMAGES.filterCoffee,
  ],
  default: [
    IMAGES.biryani,
    IMAGES.chickenDumBiryani,
    IMAGES.masalaDosa,
    IMAGES.benneDosa,
    IMAGES.curry,
    IMAGES.bbqGrill,
    IMAGES.idliVada,
    IMAGES.cafe,
    IMAGES.thali,
    IMAGES.kebabs,
    IMAGES.pavBhaji,
    IMAGES.butterNaanDal,
  ],
};

export const EDITORIAL_PHOTO_CREDITS: EditorialPhotoCredit[] = [
  { file: "hyderabadi-biryani.webp", label: "Hyderabadi Dum Biryani", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "chicken-dum-biryani.webp", label: "Chicken Dum Biryani with Raita", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "mutton-dum-biryani.webp", label: "Kolkata-Style Mutton Biryani", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "berry-pulao.webp", label: "Mutton Berry Pulao", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "chicken-mandi.webp", label: "Spiced Chicken Mandi / Kabsa", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "bbq-grill-platter.webp", label: "Sizzling Charcoal Grilled Chicken", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "tandoori-platter.webp", label: "Glazed Charcoal BBQ Chicken", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "tandoori-chicken.webp", label: "Indian Tandoori Mixed Grill Platter", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "seekh-kebabs.webp", label: "Sizzling Seekh Kebabs", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "chelo-kebab.webp", label: "Chelo Kebab with Saffron Rice", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "guntur-chicken-fry.webp", label: "Spiced South Indian Chicken Fry", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "masala-dosa.webp", label: "Rolled Masala Dosa on Banana Leaf", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "ghee-roast-dosa.webp", label: "Golden Cone Ghee Roast Dosa", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "benne-dosa.webp", label: "Crisp Benne Masala Dosa", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "ragi-dosa.webp", label: "Lacy Crisp Golden Dosa", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "idli-vada.webp", label: "Steamed Idli with Sambar & Chutney", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "ghee-podi-idli.webp", label: "South Indian Idli Platter with Sambar", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "sambar-idli.webp", label: "Warm Sambar Idli", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "medu-vada-sambar.webp", label: "Crispy Golden Medu Vada", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "pongal-vada.webp", label: "Traditional Ghee Ven Pongal", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "uttapam-chutney.webp", label: "Onion & Tomato Uttapam", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "south-indian-thali.webp", label: "Traditional Banana-Leaf Sadya", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "andhra-fish-curry.webp", label: "Spiced Coastal Fish Curry", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "prawns-fry-coastal.webp", label: "Coastal Masala Prawns", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "filter-coffee.webp", label: "South Indian Filter Kaapi", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "cold-coffee-cafe.webp", label: "Chilled Frothy Cold Coffee", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "irani-chai-bun.webp", label: "Frothy Irani Milk Chai", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "masala-chai-kulhad.webp", label: "Kulhad Masala Chai", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "bakery-puffs-biscuits.webp", label: "Flaky Golden Croissant Pastry", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "artisan-cafe.webp", label: "Artisan Café Coffee & Croissant", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "paneer-tikka.webp", label: "Charred Paneer Tikka", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "north-indian-curry.webp", label: "Butter Chicken & Garlic Naan", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "butter-naan-dal.webp", label: "Dal Makhani with Steamed Rice", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "chole-bhature.webp", label: "Chole Bhature", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "pav-bhaji.webp", label: "Buttered Mumbai Pav Bhaji", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "vada-pav.webp", label: "Mumbai Vada Pav with Fried Chili", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "street-chaat.webp", label: "Crispy Pani Puri Chaat", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "spdp-chaat.webp", label: "Loaded Dahi Sev Puri Chaat", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "samosa-kachori.webp", label: "Crispy Golden Samosas", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "kachori.webp", label: "Stuffed Rajasthani Kachoris", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "momos-chutney.webp", label: "Steamed Momos & Dipping Chutneys", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "kathi-roll.webp", label: "Grilled Kebab Kathi Roll", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "masala-omelette.webp", label: "Golden Herb & Cheese Omelette", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "steak-pasta.webp", label: "Penne alla Vodka Pasta", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "fudge-sundae.webp", label: "Chocolate Fudge Brownie & Ice Cream Sundae", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "gulab-jamun.webp", label: "Golden Syrup-Soaked Gulab Jamun", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "gulab-jamun-dessert.webp", label: "Soft Rasgulla in Syrup", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "kulfi-falooda.webp", label: "Pistachio Matka Kulfi", source: "Wikimedia Commons", license: "CC BY-SA" },
  { file: "rajasthani-sweets.webp", label: "Golden Crispy Jalebi", source: "Wikimedia Commons", license: "CC BY-SA" },
];

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PURE_VEG_PLACE_RE =
  /\b(pure\s*veg|vegetarian|sangeetha|sri\s+sangeetas|annapoorna|gowrishankar|saravana\s+bhavan|vidyarthi|mtr|mavalli|brahmin|vaishali|lmb|laxmi\s+mishthan|bikanervala|chutneys|taaza|panchakattu|ram\s+ashraya|cafe\s+madras|ram\s+ki\s+bandi|murugan\s+idli|ratna\s+cafe|rayar|karpagambal|sairam\s+parlour|sri\s+sairam|subbayya\s+gari|venkatadri|a2b|adyar\s+ananda|gokul\s+chat|sardar\s+pav\s+bhaji|sita\s+ram\s+diwan|rawat\s+mishthan|shree\s+anandhaas|sree\s+sabarees|pragati\s+tiffin|veena\s+stores|slv\s+corner|arogya\s+ahaara|asha\s+tiffins|udupi|paakashala|rameshwaram|ctr|shri\s+sagar|carnatic\s+cafe|balaram\s+mullick|millet\s+express)\b/i;

function looksVegetarianDish(text: string, isVeg?: boolean | null): boolean {
  if (isVeg === true) return true;
  if (isVeg === false) return false;
  if (
    /\b(chicken|mutton|lamb|beef|pork|fish|prawn|shrimp|crab|seafood|egg|omelette|keema|gosht|burra|tangdi|kalmi|nihari|wings|chelo|seekh|pepperoni)\b/i.test(
      text
    )
  ) {
    return false;
  }
  return /\b(veg|vegetarian|pure\s*veg|paneer|dosa|idli|vada|pongal|uttapam|upma|pesarattu|chutney|sambar|gobi|aloo|chole|bhature|dal\b|palak|mushroom|babycorn|pav\s+bhaji|vada\s+pav|pani\s+puri|sev\s+puri|spdp|bhel|samosa|kachori|jalebi|gulab|rasgulla|kulfi|falooda|sundae|fudge|dbc|ice\s*cream|coffee|kaapi|chai|tea|croissant|bun\s+maska|pastry)\b/i.test(
    text
  );
}

/**
 * Matches a dish name FIRST (before broad tags/cuisine) to a narrow, accurate pool.
 */
function detectDishPool(
  dishName: string,
  tags?: string[] | null,
  cuisine?: string | null,
  isVeg?: boolean | null
): PoolKey {
  const dishLower = dishName.trim().toLowerCase();
  const fullText = `${dishName} ${(tags ?? []).join(" ")} ${cuisine ?? ""}`
    .trim()
    .toLowerCase();
  const veg = looksVegetarianDish(fullText, isVeg);

  // 1. Exact dish-name matching (strict priority so "Masala Dosa" never hits chai, "Ven Pongal" never hits samosa)
  if (/mandi|kabsa/.test(dishLower)) return veg ? "biryani_veg" : "mandi";
  if (/biryani|pulao|palav|dum\s+rice/.test(dishLower))
    return veg ? "biryani_veg" : "biryani";
  if (/chelo\s*kebab|pathar\s*ka\s*gosht|burra|seekh|kebab|kabab|nihari/.test(dishLower))
    return veg ? "paneer_veg_north" : "kebab_tandoor";
  if (/leg\s*grill|bbq|barbecue|wings|platter|grilled\s*chicken/.test(dishLower))
    return veg ? "paneer_veg_north" : "bbq_grill";
  if (/tandoori\s*(chicken|roti|naan)?/.test(dishLower)) {
    if (/roti|naan|paneer|babycorn|mushroom|gobi/.test(dishLower) || veg)
      return "paneer_veg_north";
    return "bbq_grill";
  }
  if (/roll|shawarma|wrap|frankie/.test(dishLower))
    return veg ? "paneer_veg_north" : "kathi_roll";
  if (/dosa|pesarattu|appam|adai/.test(dishLower)) return "dosa";
  if (/pongal/.test(dishLower)) return "pongal";
  if (/uttapam|utthapam/.test(dishLower)) return "uttapam";
  if (/idli|upma/.test(dishLower)) return "idli_vada";
  if (/medu\s*vada|\bvada\b/.test(dishLower) && !/vada\s*pav/.test(dishLower))
    return "idli_vada";
  if (/vada\s*pav|dabeli/.test(dishLower)) return "vada_pav";
  if (/pav\s*bhaji|misal/.test(dishLower)) return "pav_bhaji";
  if (/omelette|omelet|bhurji|scrambled\s*egg|poached\s*egg/.test(dishLower))
    return "omelette";
  if (/kachori/.test(dishLower)) return "kachori";
  if (/samosa/.test(dishLower)) return "chaat_samosa";
  if (/pani\s*puri|spdp|sev\s*puri|dahi\s*puri|chaat|chat|golgappa|bhel/.test(dishLower))
    return "chaat_samosa";
  if (/momo|dumpling/.test(dishLower)) return "momos";
  if (/chole|bhature|kulcha|rajma/.test(dishLower)) return "chole_bhature";
  if (/paneer|palak|dal\b|makhani|gobi|mushroom|babycorn|kofta/.test(dishLower))
    return "paneer_veg_north";
  if (/prawn|shrimp|fish|crab|squid|coastal/.test(dishLower))
    return veg ? "south_indian_veg" : "coastal_seafood";
  if (/chicken\s*65|chicken\s*fry|guntur|pepper\s*chicken|nati\s*chicken/.test(dishLower))
    return veg ? "paneer_veg_north" : "coastal_seafood";
  if (/filter\s*coffee|kaapi|decoction/.test(dishLower)) return "filter_coffee";
  if (/cold\s*coffee|iced\s*coffee|iced\s*latte|frappe/.test(dishLower))
    return "cafe_coffee";
  if (/chai|bun\s*maska|osmania|irani|tea\b|biscuit|puff|croissant|bakery|khari/.test(dishLower))
    return "chai_bakery";
  if (/pasta|penne|spaghetti|pizza|burger|steak|sandwich|lasagna|risotto|continental/.test(dishLower))
    return "continental_pasta";
  if (/dbc|death\s*by\s*chocolate|sundae|fudge|brownie|ice\s*cream|gelato|waffle/.test(dishLower))
    return "ice_cream_sundae";
  if (/kulfi|falooda|jigarthanda|rasmalai|rasgulla|gulab\s*jamun|jalebi|halwa|ghewar|mithai|sweet|lassi|payasam/.test(dishLower))
    return "indian_sweets";
  if (/thali|sadya|meals|bhojanam|banana\s*leaf/.test(dishLower))
    return "south_indian_thali";
  if (/butter\s*chicken|curry|korma|rogan|handi|kadai|masala|naan|roti/.test(dishLower))
    return veg ? "paneer_veg_north" : "north_indian_curry";

  // 2. Fallback to broad category from tags/cuisine while respecting veg safety
  return detectPlacePool(dishName, cuisine ?? (tags ?? []).join(" "), veg);
}

function detectPlacePool(
  placeName: string,
  cuisine?: string | null,
  forceVeg?: boolean | null
): PoolKey {
  const text = `${placeName} ${cuisine ?? ""}`.trim().toLowerCase();
  const isPureVeg =
    forceVeg === true ||
    PURE_VEG_PLACE_RE.test(text) ||
    /\b(pure\s*veg|vegetarian)\b/i.test(text);

  if (/kebarbiq|bbq|grill|tandoori|barbecue/.test(text))
    return isPureVeg ? "paneer_veg_north" : "bbq_grill";
  if (/kebab|kabab|shawarma|burra|gosht/.test(text))
    return isPureVeg ? "paneer_veg_north" : "kebab_tandoor";
  if (/mandi|kabsa/.test(text)) return isPureVeg ? "biryani_veg" : "mandi";
  if (/biryani|pulao|dum|shadab|shah\s+ghouse|bahar|bawarchi|mehfil|paradise|meridian|meghana|arsalan|pista\s+house|thalappakatti|ambur/.test(text))
    return isPureVeg ? "biryani_veg" : "biryani";
  if (/andhra|coastal|seafood|fish|prawn|rayalaseema|trishna/.test(text))
    return isPureVeg ? "south_indian_thali" : "coastal_seafood";
  if (/dosa|vidyarthi|ctr|panchakattu/.test(text)) return "dosa";
  if (/idli|murugan|ratna/.test(text)) return "idli_vada";
  if (/tiffin|south\s*indian|udupi|mtr|sairam|vaishali|sangeetha|carnatic|rayar|karpagambal|saravana|chutneys|taaza|ram\s+ashraya|cafe\s+madras|ram\s+ki\s+bandi|annapoorna|anandhaas|sabarees|veena\s+stores|slv/.test(text))
    return "south_indian_veg";
  if (/corner\s+house|ice\s*cream|sundae|fudge|gelato|waffle|naturals|ibaco|polar\s+bear|baskin|creamstone|amadora/.test(text))
    return "ice_cream_sundae";
  if (/sweet|mithai|jalebi|gulab|rasgulla|kulfi|falooda|halwa|ghewar|rawat|lmb|lassiwala|balaram|bikanervala|almond\s+house|kanthi|asha\s+sweet/.test(text))
    return "indian_sweets";
  if (/niloufer|nimrah|kyani|goodluck|vohuman|tapri|bedekar|irani|chai|tea|bakery|kayani|subhan|karachi|bakers|patisserie|glens|theobroma|magnolia|lavonne/.test(text))
    return "chai_bakery";
  if (/filter\s+coffee|hatti\s+kaapi|kaapi/.test(text)) return "filter_coffee";
  if (/coffee|cafe|latte|espresso|roastery|third\s+wave|blue\s+tokai|big\s+chill|concu|flurys|amethyst|brahmin|airlines|bean\s+board|starbucks|barista|ccd/.test(text))
    return "cafe_coffee";
  if (/pav\s+bhaji|sardar/.test(text)) return "pav_bhaji";
  if (/vada\s+pav|goli/.test(text)) return "vada_pav";
  if (/momo|dumpling/.test(text)) return "momos";
  if (/roll|wrap|frankie|kusum|bademiya|kaatizone/.test(text))
    return isPureVeg ? "chaat_samosa" : "kathi_roll";
  if (/kachori/.test(text)) return "kachori";
  if (/pani\s+puri|chaat|chat|spdp|sev\s+puri|golgappa|bhel|samosa|gokul|elco/.test(text))
    return "chaat_samosa";
  if (/chole|bhature|sita\s+ram/.test(text)) return "chole_bhature";
  if (/pasta|steak|penne|pizza|burger|continental|italian|leopold|candies|wenger|german\s+bakery|flying\s+spaghetti|truffles|brik\s+oven|onesta|domino/.test(text))
    return "continental_pasta";
  if (/butter\s+chicken|curry|naan|roti|dal|paneer|mughlai|north\s+indian|punjabi|dhaba|britannia|gulati|rajinder|empire|spice\s+court|karim|peter\s+cat|6\s+ballygunge/.test(text))
    return isPureVeg ? "paneer_veg_north" : "north_indian_curry";

  return isPureVeg ? "default_veg" : "default";
}

function getSafePool(poolKey: PoolKey, isVeg?: boolean | null): EditorialImage[] {
  const pool = STRICT_POOLS[poolKey];
  if (isVeg === true) {
    const vegOnly = pool.filter((img) => !NON_VEG_SRCS.has(img.src));
    if (vegOnly.length > 0) return vegOnly;
    return STRICT_POOLS.default_veg;
  }
  return pool;
}

/**
 * Picks an unused image STRICTLY within the provided relevant pool.
 * If every photo inside that pool is already used on screen, it cycles
 * deterministically inside THAT SAME pool — NEVER crossing into unrelated categories!
 */
function pickWithinPool(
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
  // Pool exhausted: repeat strictly inside the same relevant pool (never cross-category!)
  return pool[start];
}

export function getEditorialImageForDish(
  dishName: string,
  tags?: string[] | null,
  cuisine?: string | null,
  isVeg?: boolean | null
): EditorialImage {
  const poolKey = detectDishPool(dishName, tags, cuisine, isVeg);
  const pool = getSafePool(poolKey, isVeg);
  const picked = pool[stableHash(dishName) % pool.length];
  return {
    src: picked.src,
    alt: dishName.trim() ? `${dishName.trim()} — ${picked.alt}` : picked.alt,
  };
}

export function getEditorialImageForPlace(
  placeName: string,
  cuisine?: string | null,
  city?: string | null,
  isVeg?: boolean | null
): EditorialImage {
  const poolKey = detectPlacePool(placeName, cuisine, isVeg);
  if (poolKey !== "default" && poolKey !== "default_veg") {
    const pool = getSafePool(poolKey, isVeg);
    const picked = pool[stableHash(`${placeName}:${city ?? ""}`) % pool.length];
    return {
      src: picked.src,
      alt: `${placeName}${cuisine ? ` (${cuisine})` : ""}`,
    };
  }
  if (isVeg === true || PURE_VEG_PLACE_RE.test(placeName)) {
    const vegPool = STRICT_POOLS.default_veg;
    const picked =
      vegPool[stableHash(`${placeName}:${city ?? ""}`) % vegPool.length];
    return { src: picked.src, alt: placeName };
  }
  return getEditorialImageForCity(city ?? "India");
}

export function getEditorialImageForCity(city: string): EditorialImage {
  const lower = city.trim().toLowerCase();
  if (lower.includes("hyderabad")) return IMAGES.biryani;
  if (lower.includes("bengaluru") || lower.includes("bangalore"))
    return IMAGES.benneDosa;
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
  if (lower.includes("coimbatore") || lower.includes("kovai"))
    return IMAGES.meduVada;
  if (lower.includes("madurai")) return IMAGES.pongalVada;
  if (lower.includes("tiruchirappalli") || lower.includes("trichy"))
    return IMAGES.uttapam;
  if (lower.includes("salem")) return IMAGES.gunturChicken;
  if (lower.includes("vellore")) return IMAGES.tandooriChicken;
  if (lower.includes("puducherry") || lower.includes("pondicherry"))
    return IMAGES.bakeryPuffs;
  if (lower.includes("erode")) return IMAGES.gheePodiIdli;
  if (lower.includes("tirunelveli")) return IMAGES.rasgulla;
  if (lower.includes("thanjavur")) return IMAGES.masalaChaiKulhad;
  if (lower.includes("tiruppur")) return IMAGES.coldCoffee;
  if (lower.includes("kanchipuram")) return IMAGES.samosaKachori;
  if (lower.includes("kolkata") || lower.includes("calcutta"))
    return IMAGES.kathiRoll;
  if (lower.includes("pune") || lower.includes("poona"))
    return IMAGES.iraniChai;
  if (lower.includes("jaipur")) return IMAGES.kachori;
  return IMAGES.thali;
}

/**
 * Category-locked image resolver for places/spots.
 * Prefers real user-uploaded photos (https://) or explicit local photos (/images/food/...),
 * otherwise deduplicates strictly within the spot's matching cuisine pool.
 */
export function assignUniqueImagesForPlaces<
  T extends {
    id: string;
    name: string;
    cuisine?: string | null;
    city?: string | null;
    isVeg?: boolean | null;
  },
>(
  places: T[],
  realPhotoByPlaceId?: Map<string, string>,
  initialUsed?: Set<string>,
  options?: { vegOnly?: boolean }
): Map<string, EditorialImage> {
  const usedSrcs = initialUsed ?? new Set<string>();
  const result = new Map<string, EditorialImage>();
  const vegOnly = Boolean(options?.vegOnly);

  for (const place of places) {
    const forceVeg = vegOnly ? true : place.isVeg;
    const realUrl = realPhotoByPlaceId?.get(place.id);
    if (
      realUrl &&
      (realUrl.startsWith("https://") || realUrl.startsWith("/images/food/")) &&
      !(vegOnly && isNonVegImageSrc(realUrl))
    ) {
      usedSrcs.add(realUrl);
      result.set(place.id, { src: realUrl, alt: place.name });
      continue;
    }

    const poolKey = detectPlacePool(place.name, place.cuisine, forceVeg);
    const pool = getSafePool(poolKey, forceVeg);
    const picked = pickWithinPool(
      pool,
      `${place.id}:${place.name}:${place.city ?? ""}`,
      usedSrcs
    );
    result.set(place.id, {
      src: picked.src,
      alt: `${place.name}${place.cuisine ? ` — ${place.cuisine}` : ""}`,
    });
  }

  return result;
}

/**
 * Relevance-first, category-locked image resolver for dishes/entries/menu items.
 *
 * Hard invariants:
 * 1. Explicit photo_url (https:// OR /images/food/...) from DB is ALWAYS rendered verbatim
 *    (unless options.vegOnly rejects a known non-veg local image).
 * 2. Fallback deduplication happens ONLY inside the dish's relevant category pool.
 * 3. Vegetarian dishes (isVeg === true, veg keywords, or options.vegOnly) NEVER receive non-veg images.
 */
export function assignUniqueImagesForDishes<
  T extends {
    id: string;
    dishName: string;
    photoUrl?: string | null;
    tags?: string[] | null;
    cuisine?: string | null;
    isVeg?: boolean | null;
  },
>(
  items: T[],
  initialUsed?: Set<string>,
  options?: { vegOnly?: boolean }
): Map<string, EditorialImage> {
  const usedSrcs = initialUsed ?? new Set<string>();
  const result = new Map<string, EditorialImage>();
  const vegOnly = Boolean(options?.vegOnly);

  for (const item of items) {
    const forceVeg = vegOnly ? true : item.isVeg;
    const url = item.photoUrl?.trim() || "";
    if (
      (url.startsWith("https://") || url.startsWith("/images/food/")) &&
      !(vegOnly && isNonVegImageSrc(url))
    ) {
      usedSrcs.add(url);
      result.set(item.id, { src: url, alt: item.dishName });
      continue;
    }

    const poolKey = detectDishPool(
      item.dishName,
      item.tags,
      item.cuisine,
      forceVeg
    );
    const pool = getSafePool(poolKey, forceVeg);
    const picked = pickWithinPool(pool, `${item.id}:${item.dishName}`, usedSrcs);
    result.set(item.id, {
      src: picked.src,
      alt: item.dishName.trim() ? item.dishName.trim() : picked.alt,
    });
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
      // City spotlight fallback can pull any unused verified city/food photo
      const start = stableHash(`city:${city}`) % ALL_IMAGES.length;
      let picked = preferred;
      for (let i = 0; i < ALL_IMAGES.length; i += 1) {
        const cand = ALL_IMAGES[(start + i) % ALL_IMAGES.length];
        if (!usedSrcs.has(cand.src)) {
          usedSrcs.add(cand.src);
          picked = cand;
          break;
        }
      }
      result.set(city, picked);
    }
  }

  return result;
}
