import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { signResetToken } from "@/utils/jwt";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 },
      );
    }

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user) {
      const token = signResetToken(user.email);
      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${baseUrl}/auth/reset-password?token=${encodeURIComponent(token)}`;
      console.log(`Password reset link for ${user.email}: ${resetUrl}`);
    }

    return NextResponse.json({
      message:
        "If that email is linked to an account, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset right now." },
      { status: 500 },
    );
  }
}
