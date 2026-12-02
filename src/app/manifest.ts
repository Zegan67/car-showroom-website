import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Apex Motors 3D Car Showroom",
    short_name: "Apex Motors",
    description:
      "Interactive 3D luxury & electric car showroom with financing calculator and online test drive booking.",
    start_url: "/",
    display: "standalone",
    background_color: "#070a10",
    theme_color: "#3b82f6"
  };
}
