import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { verifyJwt } from "@/utils/jwt";

export async function getUserFromRequest(request: Request) {
  try {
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

    if (!token) return null;

    const payload = verifyJwt(token as string);
    if (!payload?.id) return null;

    await connectDB();
    const user = await User.findById(payload.id).lean();
    return user ?? null;
  } catch (err) {
    console.error("getUserFromRequest error:", err);
    return null;
  }
}

export default getUserFromRequest;
