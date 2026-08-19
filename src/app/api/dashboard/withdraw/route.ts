import { randomUUID } from "crypto";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import getUserFromRequest from "@/lib/auth";
import Transaction from "@/models/Transaction";
import User from "@/models/User";

const WITHDRAWAL_RULES = {
  BTC: { minimum: 0.0005, fee: 0.0001, currency: "BTC" },
  NGN: { minimum: 1000, fee: 100, currency: "NGN" },
} as const;

type WithdrawalMethod = keyof typeof WITHDRAWAL_RULES;

function isMethod(value: unknown): value is WithdrawalMethod {
  return value === "BTC" || value === "NGN";
}

function errorResponse(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return errorResponse("Authentication required.", 401);

  const transactions = await Transaction.find({
    userId: user._id,
    type: "withdrawal",
  })
    .sort({ date: -1 })
    .limit(50)
    .lean();

  return NextResponse.json({
    balances: user.balances ?? { btc: 0, ngn: 0 },
    bankAccount: user.bankAccount ?? null,
    transactions,
  });
}

export async function POST(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return errorResponse("Authentication required.", 401);

  try {
    const body = await request.json();
    const method = body.method as WithdrawalMethod;
    const amount = Number(body.amount);
    const idempotencyKey =
      request.headers.get("idempotency-key") ||
      body.idempotencyKey ||
      randomUUID();
    const rules = WITHDRAWAL_RULES[method];

    if (!isMethod(method) || !rules)
      return errorResponse("Unsupported withdrawal method.");
    if (!Number.isFinite(amount) || amount <= 0)
      return errorResponse("Enter a valid withdrawal amount.");
    if (amount < rules.minimum) {
      return errorResponse(
        `Minimum withdrawal is ${rules.minimum} ${rules.currency}.`,
      );
    }

    await connectDB();
    const existing = await Transaction.findOne({
      userId: user._id,
      idempotencyKey,
    }).lean();
    if (existing)
      return NextResponse.json({ transaction: existing, duplicate: true });

    const totalDeducted = amount + rules.fee;
    const balancePath = method === "BTC" ? "balances.btc" : "balances.ngn";
    const currentBalance = Number(
      user.balances?.[method === "BTC" ? "btc" : "ngn"] ?? 0,
    );
    if (totalDeducted > currentBalance)
      return errorResponse("Insufficient available balance.");

    let withdrawal: Record<string, unknown> = {
      method,
      fee: rules.fee,
      totalDeducted,
      amountReceived: amount,
    };

    if (method === "BTC") {
      const address = String(body.address || "").trim();
      if (!/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{20,90}$/.test(address)) {
        return errorResponse("Enter a valid Bitcoin wallet address.");
      }
      withdrawal.address = address;
    } else {
      const saved = user.bankAccount?.verified ? user.bankAccount : null;
      const bankCode = String(saved?.bankCode || body.bankCode || "").trim();
      const bankName = String(saved?.bankName || body.bankName || "").trim();
      const accountNumber = String(
        saved?.accountNumber || body.accountNumber || "",
      ).trim();
      const accountName = String(
        saved?.accountName || body.accountName || "",
      ).trim();
      if (!bankCode || !bankName) return errorResponse("Select a bank.");
      if (!/^\d{10}$/.test(accountNumber))
        return errorResponse("Enter a valid 10-digit account number.");
      if (!accountName) return errorResponse("Enter the account name.");
      withdrawal = {
        ...withdrawal,
        bankCode,
        bankName,
        accountNumber,
        accountName,
      };
    }

    const transactionData = {
      userId: user._id,
      type: "withdrawal",
      amount,
      currency: rules.currency,
      description: `${method} withdrawal request`,
      status: "PENDING",
      idempotencyKey,
      withdrawal,
      date: new Date(),
    };

    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const reservedUser = await User.findOneAndUpdate(
        { _id: user._id, [balancePath]: { $gte: totalDeducted } },
        { $inc: { [balancePath]: -totalDeducted } },
        { new: true, session },
      );
      if (!reservedUser) {
        await session.abortTransaction();
        return errorResponse("Insufficient available balance.");
      }
      const [transaction] = await Transaction.create([transactionData], {
        session,
      });
      await session.commitTransaction();
      return NextResponse.json({ transaction }, { status: 201 });
    } catch (error) {
      await session.abortTransaction().catch(() => undefined);
      if (
        !(
          error instanceof Error &&
          /replica set|mongos|transaction numbers are only allowed|does not support transactions/i.test(
            error.message,
          )
        )
      )
        throw error;

      const reservedUser = await User.findOneAndUpdate(
        { _id: user._id, [balancePath]: { $gte: totalDeducted } },
        { $inc: { [balancePath]: -totalDeducted } },
        { new: true },
      );
      if (!reservedUser)
        return errorResponse("Insufficient available balance.");
      try {
        const transaction = await Transaction.create(transactionData);
        return NextResponse.json({ transaction }, { status: 201 });
      } catch (createError) {
        await User.updateOne(
          { _id: user._id },
          { $inc: { [balancePath]: totalDeducted } },
        );
        throw createError;
      }
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error("withdrawal POST error:", error);
    return NextResponse.json(
      { error: "Unable to process withdrawal." },
      { status: 500 },
    );
  }
}
