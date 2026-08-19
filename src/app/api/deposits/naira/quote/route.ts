import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";
import {
  getNairaDepositFee,
  getNairaDepositMinimum,
} from "@/services/payment-provider";

export async function POST(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    const amount = Number(body.amount);
    const minimum = getNairaDepositMinimum();
    const fee = getNairaDepositFee();
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Enter a valid amount." },
        { status: 400 },
      );
    }
    if (amount < minimum) {
      return NextResponse.json(
        { error: `Minimum deposit is ₦${minimum.toLocaleString("en-NG")}.` },
        { status: 400 },
      );
    }
    if (amount <= fee) {
      return NextResponse.json(
        { error: "Deposit amount must be greater than the transaction fee." },
        { status: 400 },
      );
    }
    return NextResponse.json({
      amount,
      currency: "NGN",
      fee,
      netAmount: amount - fee,
      minimum,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate deposit quote." },
      { status: 400 },
    );
  }
}
