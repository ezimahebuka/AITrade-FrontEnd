import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );

  const wallets = user.connectedWallets ?? [
    { id: "metamask", name: "MetaMask", status: "connected" },
  ];

  return NextResponse.json({ userId: user._id, wallets });
}
