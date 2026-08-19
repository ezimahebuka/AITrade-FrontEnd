import { createHmac, timingSafeEqual } from "crypto";

export function hasValidWebhookSignature(
  rawBody: string,
  signature: string | null,
  secret: string | undefined,
) {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const provided = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return (
    provided.length === expectedBuffer.length &&
    timingSafeEqual(provided, expectedBuffer)
  );
}
