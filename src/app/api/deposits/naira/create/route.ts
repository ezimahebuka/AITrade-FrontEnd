import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import getUserFromRequest from "@/lib/auth";
import Transaction from "@/models/Transaction";
import {
  getNairaDepositFee,
  getNairaDepositMinimum,
  paymentProvider,
  PaymentProviderNotConfiguredError,
} from "@/services/payment-provider";

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return errorResponse("Authentication required.", 401);

  try {
    const body = await request.json();
    const amount = Number(body.amount);
    const idempotencyKey =
      request.headers.get("idempotency-key") ||
      body.idempotencyKey ||
      randomUUID();
    const minimum = getNairaDepositMinimum();
    const fee = getNairaDepositFee();

    if (!Number.isFinite(amount) || amount <= 0)
      return errorResponse("Enter a valid amount.");
    if (amount < minimum)
      return errorResponse(
        `Minimum deposit is ₦${minimum.toLocaleString("en-NG")}.`,
      );
    if (amount <= fee)
      return errorResponse(
        "Deposit amount must be greater than the transaction fee.",
      );

    await connectDB();
    const existing = await Transaction.findOne({
      userId: user._id,
      idempotencyKey,
    }).lean();
    if (existing)
      return NextResponse.json({ transaction: existing, duplicate: true });

    const paymentReference = `NGN-${randomUUID()}`;
    const transaction = await Transaction.create({
      userId: user._id,
      type: "deposit",
      method: "FIAT",
      asset: "NGN",
      amount,
      fee,
      netAmount: amount - fee,
      currency: "NGN",
      paymentReference,
      idempotencyKey,
      status: "PENDING",
      description: "Naira deposit",
      date: new Date(),
    });

    try {
      const payment = await paymentProvider.initializePayment({
        paymentReference,
        amount,
        currency: "NGN",
        userId: String(user._id),
        email: user.email,
      });
      transaction.providerTransactionId = payment.providerTransactionId;
      await transaction.save();
      return NextResponse.json(
        {
          transaction,
          payment: {
            ...payment,
            paymentReference,
            amount,
            fee,
            netAmount: amount - fee,
          },
        },
        { status: 201 },
      );
    } catch (error) {
      transaction.status = "FAILED";
      await transaction.save();
      if (error instanceof PaymentProviderNotConfiguredError)
        return errorResponse(error.message, 503);
      throw error;
    }
  } catch (error) {
    console.error("naira deposit create error:", error);
    return errorResponse("Unable to create Naira deposit.", 500);
  }
}
