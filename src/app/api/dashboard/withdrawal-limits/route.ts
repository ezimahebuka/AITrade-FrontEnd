import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );

  const limits = user.withdrawalLimits ?? { daily: 10000, monthly: 50000 };

  return NextResponse.json({ userId: user._id, limits });
}
