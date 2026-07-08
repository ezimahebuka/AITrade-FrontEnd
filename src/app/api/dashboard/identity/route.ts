import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );

  // Identity verification status
  const identity = {
    verified: !!user.identityVerified,
    verifiedAt: user.identityVerifiedAt ?? null,
    level: user.identityLevel ?? "basic",
  };

  return NextResponse.json({ userId: user._id, identity });
}

export async function POST(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );

  try {
    await connectDB();
    const existingUser = await User.findById(user._id);
    if (!existingUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    existingUser.identityVerified = true;
    existingUser.identityVerifiedAt = new Date();
    existingUser.verified = true;

    await existingUser.save();

    const identity = {
      verified: true,
      verifiedAt: existingUser.identityVerifiedAt,
      level: existingUser.identityLevel ?? "basic",
    };

    return NextResponse.json(
      { userId: existingUser._id, identity },
      { status: 200 },
    );
  } catch (err) {
    console.error("Identity POST error:", err);
    return NextResponse.json(
      { error: "Failed to verify identity." },
      { status: 500 },
    );
  }
}
