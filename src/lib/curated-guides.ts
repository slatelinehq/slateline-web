export type CuratedGuide = {
  id: string;
  title: string;
  subtitle: string;
  cityLabel: string;
  href: string;
  spotsHint: string[];
  imageSrc: string;
  imageAlt: string;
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
};

export const CURATED_CITY_GUIDES: CuratedGuide[] = [
  {
    id: "hyderabad-biryanis",
    title: "Iconic Biryanis of Hyderabad",
    subtitle: "Charminar to Tolichowki — dum biryani institutions & menus.",
    cityLabel: "Hyderabad",
    href: "/explore?city=Hyderabad&q=biryani",
    spotsHint: ["Hotel Shadab", "Shah Ghouse", "Cafe Bahar", "Bawarchi"],
    imageSrc: "/images/food/mutton-dum-biryani.webp",
    imageAlt: "Fragrant saffron Hyderabadi mutton dum biryani",
  },
  {
    id: "bengaluru-dosa-coffee",
    title: "Bengaluru’s Classic Dosa & Filter Coffee Trail",
    subtitle: "Heritage tiffin rooms and benne dosa icons across the city.",
    cityLabel: "Bengaluru",
    href: "/explore?city=Bengaluru&q=dosa",
    spotsHint: ["MTR", "Vidyarthi Bhavan", "CTR", "Brahmin's Coffee Bar"],
    imageSrc: "/images/food/ghee-roast-dosa.webp",
    imageAlt: "Golden crisp ghee roast dosa with accompaniments",
  },
  {
    id: "mumbai-irani-street",
    title: "Mumbai Irani Cafés & Street Classics",
    subtitle: "Bun maska, berry pulao, butter pav bhaji, and matunga dosas.",
    cityLabel: "Mumbai",
    href: "/explore?city=Mumbai",
    spotsHint: ["Britannia & Co.", "Kyani & Co.", "Cafe Madras", "Sardar"],
    imageSrc: "/images/food/irani-chai-bun.webp",
    imageAlt: "Warm frothy milk chai in classic glass mugs",
  },
];

export const COMMUNITY_SHOWDOWNS: CommunityShowdown[] = [
  {
    id: "hyderabad-biryani",
    title: "Best Biryani in Hyderabad",
    description:
      "Shadab, Shah Ghouse, Cafe Bahar, Bawarchi, or Chicha’s? Compare real dish ratings and menus.",
    ctaLabel: "Compare spots",
    href: "/explore?city=Hyderabad&q=biryani",
    tag: "Hyderabad",
    imageSrc: "/images/food/hyderabadi-biryani.webp",
    imageAlt: "Hyderabadi biryani showdown",
  },
  {
    id: "filter-coffee-tiffins",
    title: "Classic Filter Coffee & Tiffins",
    description:
      "From crisp benne dosas to ghee podi idlis — browse every tiffin classic worth waking up for.",
    ctaLabel: "Explore tiffins",
    href: "/explore?city=Bengaluru&q=dosa",
    tag: "South India",
    imageSrc: "/images/food/filter-coffee.webp",
    imageAlt: "Frothy South Indian filter coffee",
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
  },
];
