import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import getUserFromRequest from "@/lib/auth";
import DepositSession from "@/models/DepositSession";
import {
  cryptoProvider,
  ProviderNotConfiguredError,
  type CryptoAsset,
  type CryptoNetwork,
} from "@/services/crypto-provider";

const SESSION_TTL_SECONDS = 60;

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return errorResponse("Authentication required.", 401);

  try {
    const body = await request.json().catch(() => ({}));
    const asset = body.asset || "BTC";
    const network = body.network || "BITCOIN";
    if (asset !== "BTC" || network !== "BITCOIN") {
      return errorResponse("Unsupported crypto asset or network.");
    }

    await connectDB();
    const activeSessions = await DepositSession.find({
      userId: user._id,
      status: "ACTIVE",
    })
      .select({ depositAddress: 1 })
      .lean();
    const depositAddress = await cryptoProvider.getDepositAddress({
      asset: asset as CryptoAsset,
      network: network as CryptoNetwork,
      userId: String(user._id),
      excludeAddresses: activeSessions.map((item) => item.depositAddress),
    });
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

    await DepositSession.updateMany(
      { userId: user._id, status: "ACTIVE" },
      { $set: { status: "EXPIRED" } },
    );
    const session = await DepositSession.create({
      userId: user._id,
      sessionId: randomUUID(),
      asset,
      network,
      depositAddress,
      status: "ACTIVE",
      createdAt: now,
      expiresAt,
    });

    return NextResponse.json({
      session: {
        sessionId: session.sessionId,
        asset: session.asset,
        network: session.network,
        depositAddress: session.depositAddress,
        status: session.status,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
      },
      minimumDeposit: Number(process.env.BTC_DEPOSIT_MINIMUM ?? 0.0001),
      requiredConfirmations: Number(
        process.env.BTC_REQUIRED_CONFIRMATIONS ?? 3,
      ),
    });
  } catch (error) {
    if (error instanceof ProviderNotConfiguredError) {
      return errorResponse(error.message, 503);
    }
    console.error("crypto deposit session error:", error);
    return errorResponse("Unable to create a crypto deposit session.", 500);
  }
}
