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
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
