import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );

  // Example connected brokers
  const brokers = user.connectedBrokers ?? [
    { id: "bybit", name: "BYBIT", status: "connected" },
    { id: "xtb", name: "XTB", status: "disconnected" },
  ];

  return NextResponse.json({ userId: user._id, brokers });
}
