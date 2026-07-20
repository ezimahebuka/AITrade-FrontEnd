import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";
import connectDB from "@/lib/db";
import Transaction from "@/models/Transaction";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  // Query transactions for the authenticated user
  try {
    await connectDB();
    const transactions = await Transaction.find({ userId: user._id })
      .sort({ date: -1 })
      .limit(200)
      .lean();

    return NextResponse.json({ userId: user._id, transactions });
  } catch (err) {
    console.error("transactions GET error:", err);
    return NextResponse.json(
      { error: "Failed to load transactions." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  // Dev helper: create a transaction for the current authenticated user
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const {
      type = "deposit",
      amount = 0,
      currency = "USD",
      description = "",
      pair = "",
      side = "",
      profit = 0,
      status = "completed",
    } = body;

    await connectDB();
    const tx = await Transaction.create({
      userId: user._id,
      type,
      amount,
      currency,
      pair,
      side,
      profit,
      description,
      date: new Date(),
      status,
    });

    return NextResponse.json({ transaction: tx }, { status: 201 });
  } catch (err) {
    console.error("transactions POST error:", err);
    return NextResponse.json(
      { error: "Failed to create transaction." },
      { status: 500 },
    );
  }
}
