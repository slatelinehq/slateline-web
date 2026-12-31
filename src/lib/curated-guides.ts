export type CuratedGuide = {
  id: string;
  title: string;
  subtitle: string;
  cityLabel: string;
  href: string;
  spotsHint: string[];
  imageSrc: string;
  imageAlt: string;
  isVeg: boolean;
};

export type CommunityShowdown = {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  tag: string;
  imageSrc: string;
  imageAlt: string;
  isVeg: boolean;
};

export const CURATED_CITY_GUIDES: CuratedGuide[] = [
  {
    id: "bengaluru-dosa-coffee",
    title: "Bengaluru Benne Dosa & Filter Coffee",
    subtitle: "Heritage tiffin rooms and crisp benne dosa icons across the city.",
    cityLabel: "Bengaluru",
    href: "/explore?city=Bengaluru&q=dosa",
    spotsHint: ["MTR", "Vidyarthi Bhavan", "CTR", "Brahmin's Coffee Bar"],
    imageSrc: "/images/food/benne-dosa.webp",
    imageAlt: "Crisp golden buttered benne masala dosa with fresh coconut chutney",
    isVeg: true,
  },
  {
    id: "mumbai-pav-bhaji-chaat",
    title: "Mumbai Pav Bhaji & Chaat Classics",
    subtitle: "Buttered pav bhaji, matunga dosas, and tangy street chaat favourites.",
    cityLabel: "Mumbai",
    href: "/explore?city=Mumbai&q=pav%20bhaji",
    spotsHint: ["Sardar Pav Bhaji", "Cafe Madras", "Elco Pani Puri Centre", "Ram Ashraya"],
    imageSrc: "/images/food/pav-bhaji.webp",
    imageAlt: "Mumbai street-style buttered pav bhaji topped with cilantro and onions",
    isVeg: true,
  },
  {
    id: "chennai-filter-coffee-tiffins",
    title: "Chennai Filter Coffee & Tiffin Icons",
    subtitle: "Steaming sambar idli, ghee pongal, and brass-tumbler filter kaapi.",
    cityLabel: "Chennai",
    href: "/explore?city=Chennai&q=idli",
    spotsHint: ["Murugan Idli Shop", "Ratna Cafe", "Rayar's Mess", "Karpagambal Mess"],
    imageSrc: "/images/food/filter-coffee.webp",
    imageAlt: "Frothy South Indian filter coffee in a stainless steel tumbler and dabarah",
    isVeg: true,
  },
  {
    id: "hyderabad-irani-chai-bakeries",
    title: "Hyderabad Irani Chai & Bakeries",
    subtitle: "Classic Irani chai addas, warm bun maska, and heritage bakery bites.",
    cityLabel: "Hyderabad",
    href: "/explore?city=Hyderabad&q=chai",
    spotsHint: ["Cafe Niloufer", "Nimrah Cafe & Bakery", "Subhan Bakery", "Ram Ki Bandi"],
    imageSrc: "/images/food/irani-chai-bun.webp",
    imageAlt: "Warm frothy Irani milk chai poured into classic glass mugs",
    isVeg: true,
  },
  {
    id: "delhi-chole-bhature-snacks",
    title: "Delhi Chole Bhature & Old-School Snacks",
    subtitle: "Fluffy bhature, spicy chickpeas, crisp samosas, and nostalgic stops.",
    cityLabel: "Delhi NCR",
    href: "/explore?city=Delhi%20NCR&q=chole",
    spotsHint: ["Sita Ram Diwan Chand", "Saravana Bhavan", "Carnatic Cafe", "Wenger's"],
    imageSrc: "/images/food/chole-bhature.webp",
    imageAlt: "Puffed golden bhature served with spiced chickpea chole",
    isVeg: true,
  },
  {
    id: "jaipur-kachori-street",
    title: "Jaipur Kachori & Street Classics",
    subtitle: "Flaky pyaaz kachori, kulhad chai, and classic Rajasthani sweets.",
    cityLabel: "Jaipur",
    href: "/explore?city=Jaipur&q=kachori",
    spotsHint: ["Rawat Mishthan Bhandar", "Tapri Central", "Lassiwala", "LMB"],
    imageSrc: "/images/food/kachori.webp",
    imageAlt: "Flaky golden Rajasthani kachoris served with mint and tamarind chutneys",
    isVeg: true,
  },
  {
    id: "hyderabad-biryanis",
    title: "Iconic Biryanis of Hyderabad",
    subtitle: "Charminar to Tolichowki — dum biryani institutions & menus.",
    cityLabel: "Hyderabad",
    href: "/explore?city=Hyderabad&q=biryani",
    spotsHint: ["Hotel Shadab", "Shah Ghouse", "Cafe Bahar", "Bawarchi"],
    imageSrc: "/images/food/hyderabadi-biryani.webp",
    imageAlt: "Fragrant saffron Hyderabadi dum biryani with green cardamom",
    isVeg: false,
  },
];

export const COMMUNITY_SHOWDOWNS: CommunityShowdown[] = [
  {
    id: "bengaluru-benne-dosa",
    title: "Bengaluru Benne Dosa Legends",
    description:
      "Vidyarthi Bhavan, CTR, or The Rameshwaram Cafe? Compare crisp golden dosas and tiffin favourites.",
    ctaLabel: "Compare dosas",
    href: "/explore?city=Bengaluru&q=dosa",
    tag: "Bengaluru",
    imageSrc: "/images/food/ghee-roast-dosa.webp",
    imageAlt: "Golden crisp cone ghee roast dosa with sambar and coconut chutney",
    isVeg: true,
  },
  {
    id: "hyderabad-irani-chai",
    title: "Hyderabad Irani Chai & Bun Maska",
    description:
      "Cafe Niloufer, Nimrah Cafe, or Subhan Bakery? Explore the city's beloved morning chai rituals.",
    ctaLabel: "Explore cafés",
    href: "/explore?city=Hyderabad&q=chai",
    tag: "Hyderabad",
    imageSrc: "/images/food/masala-chai-kulhad.webp",
    imageAlt: "Steaming masala chai served in a traditional earthen kulhad cup",
    isVeg: true,
  },
  {
    id: "chennai-tiffin-icons",
    title: "Chennai Tiffin Icons",
    description:
      "Murugan Idli Shop, Ratna Cafe, or Rayar's Mess? Browse fluffy idlis, sambar, and ven pongal.",
    ctaLabel: "Explore tiffins",
    href: "/explore?city=Chennai&q=idli",
    tag: "Chennai",
    imageSrc: "/images/food/ghee-podi-idli.webp",
    imageAlt: "Platter of steamed South Indian idlis with fresh chutney and bowls of sambar",
    isVeg: true,
  },
  {
    id: "hyderabad-biryani",
    title: "Best Biryani in Hyderabad",
    description:
      "Shadab, Shah Ghouse, Cafe Bahar, Bawarchi, or Chicha’s? Compare real dish ratings and menus.",
    ctaLabel: "Compare spots",
    href: "/explore?city=Hyderabad&q=biryani",
    tag: "Hyderabad",
    imageSrc: "/images/food/chicken-dum-biryani.webp",
    imageAlt: "Spiced chicken dum biryani plated with raita and lime",
    isVeg: false,
  },
  {
    id: "kebabs-and-chaats",
    title: "Late-Night Kebabs & Chaats",
    description:
      "Seekh rolls, pathar ka gosht, and tangy street chaats across Mumbai, Delhi, and Hyderabad.",
    ctaLabel: "Explore kebabs",
    href: "/explore?q=kebab",
    tag: "Pan-India",
    imageSrc: "/images/food/seekh-kebabs.webp",
    imageAlt: "Charred seekh kebabs off the grill",
    isVeg: false,
  },
];

export function getCuratedCityGuides(options?: {
  vegOnly?: boolean;
}): CuratedGuide[] {
  if (options?.vegOnly) {
    return CURATED_CITY_GUIDES.filter((g) => g.isVeg);
  }
  return CURATED_CITY_GUIDES;
}

export function getCommunityShowdowns(options?: {
  vegOnly?: boolean;
}): CommunityShowdown[] {
  if (options?.vegOnly) {
    return COMMUNITY_SHOWDOWNS.filter((s) => s.isVeg);
  }
  return COMMUNITY_SHOWDOWNS;
}
