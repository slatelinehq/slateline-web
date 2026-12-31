export type SuggestedMenuItem = {
  name: string;
  category: string;
  price_inr: number;
  is_veg: boolean | null;
};

type CuisineTemplate = {
  label: string;
  keywords: RegExp;
  items: SuggestedMenuItem[];
};

const CUISINE_TEMPLATES: CuisineTemplate[] = [
  {
    label: "Biryani & Hyderabadi",
    keywords: /biryani|hyderabadi|mughlai|arabian|mandi|kebab|kabab|bbq|grill|tandoori/,
    items: [
      { name: "Chicken Dum Biryani", category: "Biryani", price_inr: 280, is_veg: false },
      { name: "Mutton Dum Biryani", category: "Biryani", price_inr: 390, is_veg: false },
      { name: "Veg Dum Biryani", category: "Biryani", price_inr: 220, is_veg: true },
      { name: "Egg Biryani", category: "Biryani", price_inr: 240, is_veg: false },
      { name: "Chicken 65", category: "Starters", price_inr: 260, is_veg: false },
      { name: "Tandoori Chicken (Half)", category: "Shawarma & Kebabs", price_inr: 320, is_veg: false },
      { name: "Paneer Tikka", category: "Starters", price_inr: 260, is_veg: true },
      { name: "Butter Naan", category: "Breads & Sides", price_inr: 60, is_veg: true },
      { name: "Mirchi Ka Salan", category: "Breads & Sides", price_inr: 80, is_veg: true },
      { name: "Double Ka Meetha", category: "Desserts", price_inr: 120, is_veg: true },
      { name: "Irani Chai", category: "Beverages", price_inr: 35, is_veg: true },
    ],
  },
  {
    label: "South Indian & Tiffins",
    keywords: /south indian|south_indian|tiffin|dosa|idli|udupi|andhra|coastal|karnataka|kerala|tamil|mess/,
    items: [
      { name: "Masala Dosa", category: "Tiffins", price_inr: 80, is_veg: true },
      { name: "Ghee Roast Dosa", category: "Tiffins", price_inr: 110, is_veg: true },
      { name: "Plain Dosa", category: "Tiffins", price_inr: 60, is_veg: true },
      { name: "Idli Vada Combo", category: "Tiffins", price_inr: 70, is_veg: true },
      { name: "Ghee Podi Idli", category: "Tiffins", price_inr: 90, is_veg: true },
      { name: "Rava Dosa", category: "Tiffins", price_inr: 95, is_veg: true },
      { name: "Onion Uttapam", category: "Tiffins", price_inr: 85, is_veg: true },
      { name: "Pesarattu Upma", category: "Tiffins", price_inr: 100, is_veg: true },
      { name: "Poori Bhaji", category: "Tiffins", price_inr: 85, is_veg: true },
      { name: "South Indian Meals (Thali)", category: "Mains", price_inr: 160, is_veg: true },
      { name: "Filter Coffee", category: "Beverages", price_inr: 40, is_veg: true },
    ],
  },
  {
    label: "North Indian & Curry",
    keywords: /north indian|north_indian|punjabi|indian|curry|dhaba|thali|vegetarian|regional/,
    items: [
      { name: "Butter Chicken", category: "Mains", price_inr: 320, is_veg: false },
      { name: "Paneer Butter Masala", category: "Mains", price_inr: 260, is_veg: true },
      { name: "Dal Makhani", category: "Mains", price_inr: 240, is_veg: true },
      { name: "Kadhai Paneer", category: "Mains", price_inr: 270, is_veg: true },
      { name: "Garlic Naan", category: "Breads & Sides", price_inr: 70, is_veg: true },
      { name: "Tandoori Roti", category: "Breads & Sides", price_inr: 35, is_veg: true },
      { name: "Jeera Rice", category: "Mains", price_inr: 170, is_veg: true },
      { name: "Tandoori Chicken", category: "Starters", price_inr: 340, is_veg: false },
      { name: "Crispy Corn", category: "Starters", price_inr: 210, is_veg: true },
      { name: "Sweet Lassi", category: "Beverages", price_inr: 90, is_veg: true },
      { name: "Gulab Jamun", category: "Desserts", price_inr: 110, is_veg: true },
    ],
  },
  {
    label: "Cafe, Coffee & Bakery",
    keywords: /cafe|coffee|bakery|cake|pastry|tea|chai|dessert|sweet|ice cream|ice_cream|gelato/,
    items: [
      { name: "Cappuccino", category: "Beverages", price_inr: 180, is_veg: true },
      { name: "Iced Latte", category: "Beverages", price_inr: 210, is_veg: true },
      { name: "Cold Coffee", category: "Beverages", price_inr: 190, is_veg: true },
      { name: "Masala Chai", category: "Chai & Bakery", price_inr: 60, is_veg: true },
      { name: "Bun Maska", category: "Chai & Bakery", price_inr: 70, is_veg: true },
      { name: "Butter Croissant", category: "Chai & Bakery", price_inr: 150, is_veg: true },
      { name: "Grilled Veg Sandwich", category: "Street Food", price_inr: 190, is_veg: true },
      { name: "Chocolate Truffle Pastry", category: "Desserts", price_inr: 140, is_veg: true },
      { name: "Hot Chocolate", category: "Beverages", price_inr: 220, is_veg: true },
      { name: "Classic Cheesecake", category: "Desserts", price_inr: 240, is_veg: true },
    ],
  },
  {
    label: "Chinese & Asian",
    keywords: /chinese|asian|noodle|momos|momo|thai|korean|japanese|sushi|pan-asian/,
    items: [
      { name: "Veg Hakka Noodles", category: "Mains", price_inr: 210, is_veg: true },
      { name: "Chicken Hakka Noodles", category: "Mains", price_inr: 250, is_veg: false },
      { name: "Chicken Fried Rice", category: "Mains", price_inr: 240, is_veg: false },
      { name: "Gobi Manchurian", category: "Starters", price_inr: 200, is_veg: true },
      { name: "Chilli Chicken", category: "Starters", price_inr: 270, is_veg: false },
      { name: "Steamed Veg Momos", category: "Street Food", price_inr: 130, is_veg: true },
      { name: "Steamed Chicken Momos", category: "Street Food", price_inr: 160, is_veg: false },
      { name: "Sweet Corn Soup", category: "Starters", price_inr: 130, is_veg: true },
      { name: "Honey Chilli Potato", category: "Starters", price_inr: 190, is_veg: true },
      { name: "Schezwan Fried Rice", category: "Mains", price_inr: 220, is_veg: true },
    ],
  },
  {
    label: "Fast Food & Street Food",
    keywords: /fast food|fast_food|burger|pizza|shawarma|roll|chaat|sandwich|continental|italian|pasta|cafe/,
    items: [
      { name: "Crispy Chicken Burger", category: "Mains", price_inr: 190, is_veg: false },
      { name: "Paneer Tikka Roll", category: "Shawarma & Kebabs", price_inr: 150, is_veg: true },
      { name: "Chicken Shawarma", category: "Shawarma & Kebabs", price_inr: 160, is_veg: false },
      { name: "Margherita Pizza", category: "Mains", price_inr: 280, is_veg: true },
      { name: "Peri Peri Fries", category: "Starters", price_inr: 130, is_veg: true },
      { name: "Penne Arrabbiata", category: "Mains", price_inr: 260, is_veg: true },
      { name: "Pani Puri", category: "Street Food", price_inr: 50, is_veg: true },
      { name: "Samosa Chaat", category: "Street Food", price_inr: 80, is_veg: true },
      { name: "Garlic Bread", category: "Breads & Sides", price_inr: 140, is_veg: true },
      { name: "Fresh Lime Soda", category: "Beverages", price_inr: 70, is_veg: true },
    ],
  },
];

const DEFAULT_FALLBACK: CuisineTemplate = {
  label: "Popular Indian Dishes",
  keywords: /.*/,
  items: [
    { name: "Masala Dosa", category: "Tiffins", price_inr: 80, is_veg: true },
    { name: "Chicken Dum Biryani", category: "Biryani", price_inr: 260, is_veg: false },
    { name: "Veg Biryani", category: "Biryani", price_inr: 200, is_veg: true },
    { name: "Paneer Butter Masala", category: "Mains", price_inr: 250, is_veg: true },
    { name: "Butter Naan", category: "Breads & Sides", price_inr: 55, is_veg: true },
    { name: "Gobi Manchurian", category: "Starters", price_inr: 190, is_veg: true },
    { name: "Chicken 65", category: "Starters", price_inr: 240, is_veg: false },
    { name: "Veg Fried Rice", category: "Mains", price_inr: 190, is_veg: true },
    { name: "Masala Chai", category: "Beverages", price_inr: 30, is_veg: true },
    { name: "Filter Coffee", category: "Beverages", price_inr: 40, is_veg: true },
  ],
};

export function getSuggestedMenuForCuisine(
  cuisine?: string | null,
  placeName?: string | null
): { label: string; items: SuggestedMenuItem[] } {
  const haystack = `${cuisine ?? ""} ${placeName ?? ""}`.trim().toLowerCase();
  if (!haystack) {
    return { label: DEFAULT_FALLBACK.label, items: DEFAULT_FALLBACK.items };
  }

  for (const tpl of CUISINE_TEMPLATES) {
    if (tpl.keywords.test(haystack)) {
      return { label: tpl.label, items: tpl.items };
    }
  }

  return { label: DEFAULT_FALLBACK.label, items: DEFAULT_FALLBACK.items };
}
