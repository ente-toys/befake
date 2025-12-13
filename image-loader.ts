import type { ImageLoaderProps } from "next/image";

const images: Record<string, { local: string; cloudflare: string }> = {
  "/examples/1": { local: "/examples/befake-1.jpeg", cloudflare: "e9c8755e-b7fe-48e1-67bb-f5f537a89e00" },
  "/examples/2": { local: "/examples/befake-2.jpeg", cloudflare: "5d198e34-9502-40b1-417b-71d7bd5b3400" },
  "/examples/3": { local: "/examples/befake-3.jpg", cloudflare: "8dd441e4-0643-4f7b-2dee-be1ec5034200" },
  "/examples/4": { local: "/examples/befake-4.jpeg", cloudflare: "36399766-1944-40e3-f8cf-28cf6fbc4d00" },
  "/examples/5": { local: "/examples/befake-5.jpeg", cloudflare: "dd67a8a6-388e-49e4-bae7-f370eec4ab00" },
};

export default function cloudflareLoader({ src }: ImageLoaderProps) {
  const image = images[src];
  if (image) {
    if (process.env.NODE_ENV === "development") {
      return image.local;
    }
    return `https://imagedelivery.net/gwqtS4kafZruByi--g_VMg/${image.cloudflare}/public`;
  }

  return src;
}
