import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { hasValidWebhookSignature } from "@/lib/webhook";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import {
  paymentProvider,
  PaymentProviderNotConfiguredError,
} from "@/services/payment-provider";

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (
    !hasValidWebhookSignature(
      rawBody,
      request.headers.get("x-payment-signature"),
      process.env.PAYMENT_WEBHOOK_SECRET,
    )
  ) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 },
    );
  }

  try {
    const payload = JSON.parse(rawBody);
    const paymentReference = String(payload.paymentReference || "").trim();
    if (!paymentReference) {
      return NextResponse.json(
        { error: "Payment reference is required." },
        { status: 400 },
      );
    }

    const verified = await paymentProvider.verifyPayment(paymentReference);
    await connectDB();
    const transaction = await Transaction.findOne({ paymentReference });
    if (!transaction)
      return NextResponse.json(
        { error: "Deposit not found." },
        { status: 404 },
      );
    if (
      transaction.currency !== verified.currency ||
      transaction.amount !== verified.amount
    ) {
      return NextResponse.json(
        { error: "Verified payment does not match deposit." },
        { status: 400 },
      );
    }
    if (verified.status !== "COMPLETED") {
      transaction.status = verified.status;
      transaction.providerTransactionId = verified.providerTransactionId;
      await transaction.save();
      return NextResponse.json({ received: true, status: verified.status });
    }

    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const credited = await Transaction.findOneAndUpdate(
        { _id: transaction._id, status: { $ne: "COMPLETED" } },
        {
          $set: {
            status: "COMPLETED",
            providerTransactionId: verified.providerTransactionId,
          },
        },
        { new: true, session },
      );
      if (credited) {
        await User.updateOne(
          { _id: transaction.userId },
          {
            $inc: {
              "balances.ngn": transaction.netAmount || transaction.amount,
            },
          },
          { session },
        );
      }
      await session.commitTransaction();
      return NextResponse.json({
        received: true,
        duplicate: !credited,
        status: "COMPLETED",
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    if (error instanceof PaymentProviderNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("payment webhook error:", error);
    return NextResponse.json(
      { error: "Unable to process payment webhook." },
      { status: 500 },
    );
  }
}
