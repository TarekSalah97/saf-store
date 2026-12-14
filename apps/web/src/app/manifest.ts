import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SAF — Everyday just got elevated",
    short_name: "SAF",
    description: "Soft, considered knitwear for Egyptian women.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#8e1826",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
