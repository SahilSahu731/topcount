import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TopCount",
    short_name: "TopCount",
    description: "Find the best tool for the job, ranked by ratings and real use",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f1e4",
    theme_color: "#15110c",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
