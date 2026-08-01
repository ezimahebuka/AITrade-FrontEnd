import { NextResponse } from "next/server";
import { registerClient, unregisterClient } from "@/lib/sse";

export async function GET(req: Request) {
  const headers = new Headers({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      // helper to write to controller
      const write = (chunk: string) =>
        controller.enqueue(encoder.encode(chunk));
      const id = registerClient(write);

      // send a comment to keep connection alive
      write(`: connected\n\n`);

      // on client disconnect, cleanup
      const abort = () => {
        unregisterClient(id);
        try {
          controller.close();
        } catch (e) {
          /* ignore */
        }
      };

      try {
        // @ts-ignore - Node fetch Request has signal
        req.signal.addEventListener("abort", abort);
      } catch (e) {
        // ignore if not available
      }
    },
    cancel() {
      // noop
    },
  });

  return new Response(stream, { headers });
}
