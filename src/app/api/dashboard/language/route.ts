import { NextResponse } from "next/server";
import getUserFromRequest from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const language = user.language ?? { code: "en", name: "English" };

  return NextResponse.json({ userId: user._id, language });
}
