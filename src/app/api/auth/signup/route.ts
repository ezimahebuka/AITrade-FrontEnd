import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { signJwt } from "@/utils/jwt";

const generateReferral = () =>
  `QE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

async function createUniqueReferralCode(preferred?: string) {
  let code = preferred?.trim().toUpperCase() || generateReferral();
  while (await User.findOne({ referralCode: code })) {
    code = generateReferral();
  }
  return code;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password, referralCode } = body;

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { error: "Missing required signup fields." },
        { status: 400 },
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account already exists with this email." },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const referral = await createUniqueReferralCode(referralCode);

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      referralCode: referral,
      status: "active",
      verified: false,
    });

    const token = signJwt({ id: user._id.toString(), email: user.email });

    const res = NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          referralCode: user.referralCode,
          verified: user.verified,
          status: user.status,
        },
        token,
      },
      { status: 201 },
    );

    // set httpOnly cookie so server-side routes/middleware can verify session
    res.cookies.set("qe-token", token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60, // 1 hour
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again later." },
      { status: 500 },
    );
  }
}
