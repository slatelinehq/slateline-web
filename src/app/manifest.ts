import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Slateline — Social Food Diary",
    short_name: "Slateline",
    description:
      "Track dishes you've eaten, explore menus across India, and share honest reviews with friends.",
    start_url: "/",
    display: "standalone",
    background_color: "#14100E",
    theme_color: "#C84B24",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
