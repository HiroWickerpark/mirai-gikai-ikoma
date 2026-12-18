import { OGP_IMAGE_BASE64 } from "@/lib/assets/ogp-image";

export function GET() {
  return new Response(Buffer.from(OGP_IMAGE_BASE64, "base64"), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
