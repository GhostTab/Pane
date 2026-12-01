import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pane",
    short_name: "Pane",
    description:
      "Build a personal Bento page at your username.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f5f3",
    theme_color: "#f3f5f3",
    orientation: "portrait-primary",
    categories: ["social", "lifestyle"],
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
        purpose: "maskable",
      },
    ],
  };
}
