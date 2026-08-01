import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { verifyJwt } from "@/utils/jwt";

export async function GET(request: Request) {
  try {
    // Prefer server-set httpOnly cookie `qe-token`, fall back to Authorization header
    let token: string | null = null;
    try {
      const cookieStore = await cookies();
      token = cookieStore.get("qe-token")?.value ?? null;
    } catch (e) {
      token = null;
    }

    if (!token) {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        token = authHeader.slice(7);
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const payload = verifyJwt(token as string);
    if (!payload?.id) {
      return NextResponse.json(
        { error: "Invalid authentication token." },
        { status: 401 },
      );
    }

    await connectDB();
    const user = await User.findById(payload.id);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        referralCode: user.referralCode,
        verified: user.verified,
        status: user.status,
        identityVerified: !!user.identityVerified,
        identityVerifiedAt: user.identityVerifiedAt
          ? user.identityVerifiedAt.toISOString()
          : null,
        demoBalance: user.demoBalance ?? 0,
        liveBalance: user.liveBalance ?? 0,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { error: "Unable to validate token." },
      { status: 401 },
    );
  }
}
