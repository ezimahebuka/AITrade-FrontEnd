import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { hasValidWebhookSignature } from "@/lib/webhook";
import DepositSession from "@/models/DepositSession";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import {
  cryptoProvider,
  ProviderNotConfiguredError,
} from "@/services/crypto-provider";

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (
    !hasValidWebhookSignature(
      rawBody,
      request.headers.get("x-crypto-signature"),
      process.env.CRYPTO_WEBHOOK_SECRET,
    )
  ) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 },
    );
  }

  try {
    const payload = JSON.parse(rawBody);
    const transactionHash = String(payload.transactionHash || "").trim();
    const depositAddress = String(payload.depositAddress || "").trim();
    if (!transactionHash || !depositAddress) {
      return NextResponse.json(
        { error: "Transaction hash and deposit address are required." },
        { status: 400 },
      );
    }

    const verified = await cryptoProvider.verifyTransaction({
      transactionHash,
      depositAddress,
      asset: payload.asset || "BTC",
      network: payload.network || "BITCOIN",
    });
    if (
      verified.asset !== "BTC" ||
      verified.network !== "BITCOIN" ||
      verified.amount <= 0
    ) {
      return NextResponse.json(
        { error: "Unsupported or invalid crypto transaction." },
        { status: 400 },
      );
    }

    await connectDB();
    const depositSession = await DepositSession.findOne({
      depositAddress: verified.depositAddress,
      asset: verified.asset,
      network: verified.network,
    }).sort({ createdAt: -1 });
    if (!depositSession)
      return NextResponse.json(
        { error: "Deposit address not recognized." },
        { status: 404 },
      );

    const requiredConfirmations = Number(
      process.env.BTC_REQUIRED_CONFIRMATIONS ?? 3,
    );
    const status =
      verified.confirmations >= requiredConfirmations
        ? "COMPLETED"
        : "CONFIRMING";
    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const existing = await Transaction.findOne({ transactionHash }).session(
        session,
      );
      if (existing?.status === "COMPLETED") {
        await session.commitTransaction();
        return NextResponse.json({
          received: true,
          duplicate: true,
          status: "COMPLETED",
        });
      }
      const shouldCredit =
        status === "COMPLETED" && existing?.status !== "COMPLETED";

      if (existing) {
        existing.status = status;
        existing.confirmations = verified.confirmations;
        existing.providerTransactionId = verified.providerTransactionId;
        await existing.save({ session });
      } else {
        await Transaction.create(
          [
            {
              userId: depositSession.userId,
              type: "deposit",
              method: "CRYPTO",
              asset: verified.asset,
              network: verified.network,
              amount: verified.amount,
              netAmount: verified.amount,
              currency: verified.asset,
              depositAddress: verified.depositAddress,
              transactionHash: verified.transactionHash,
              providerTransactionId: verified.providerTransactionId,
              confirmations: verified.confirmations,
              status,
              description: "Bitcoin deposit",
              date: new Date(),
            },
          ],
          { session },
        );
      }

      if (status === "COMPLETED") {
        const creditGuard = await Transaction.findOneAndUpdate(
          { transactionHash, status: "COMPLETED" },
          { $set: { confirmations: verified.confirmations } },
          { new: true, session },
        );
        if (shouldCredit && creditGuard) {
          await User.updateOne(
            { _id: depositSession.userId },
            { $inc: { "balances.btc": verified.amount } },
            { session },
          );
        }
      }
      await DepositSession.updateOne(
        { _id: depositSession._id },
        { $set: { status } },
        { session },
      );
      await session.commitTransaction();
      return NextResponse.json({ received: true, status });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    if (error instanceof ProviderNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("crypto webhook error:", error);
    return NextResponse.json(
      { error: "Unable to process crypto webhook." },
      { status: 500 },
    );
  }
}
