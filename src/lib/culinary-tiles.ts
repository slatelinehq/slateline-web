const POSTER_CLASSES = [
  "poster-tile-terracotta",
  "poster-tile-saffron",
  "poster-tile-herb",
  "poster-tile-espresso",
] as const;

export function getCulinaryPosterClass(seed: string): string {
  const clean = seed.trim().toLowerCase();
  if (!clean) return POSTER_CLASSES[0];

  if (
    /biryani|kebab|kabab|grill|mandi|tikka|tandoori|nihari|shawarma|pav bhaji|chaat|spicy|laal/.test(
      clean
    )
  ) {
    return "poster-tile-terracotta";
  }
  if (
    /dosa|idli|vada|tiffin|pulao|dessert|halwa|gulab|falooda|ice cream|bakery|bun|cake|pastry|waffle|lassi/.test(
      clean
    )
  ) {
    return "poster-tile-saffron";
  }
  if (/veg|paneer|salad|herb|green|matcha|mint|chutney|sambar|south/.test(clean)) {
    return "poster-tile-herb";
  }
  if (/chai|coffee|kaapi|espresso|cafe|tea|roastery|irani|filter/.test(clean)) {
    return "poster-tile-espresso";
  }

  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return POSTER_CLASSES[hash % POSTER_CLASSES.length];
}
