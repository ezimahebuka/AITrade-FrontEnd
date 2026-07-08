import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );

  // Example security/2FA data
  const security = {
    twoFactorEnabled: !!user.twoFactorEnabled,
    emailVerified: !!user.verified,
    lastPasswordChange: user.passwordChangedAt ?? null,
  };

  return NextResponse.json({ userId: user._id, security });
}
