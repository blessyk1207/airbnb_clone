
import { getCurrentUser } from "@/lib/session";
import { NextResponse } from "next/server";

export async function requireAuth(
  allowedRoles?: ("GUEST" | "HOST" | "ADMIN")[]
) {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      ),
    };
  }

  return {
    user,
    response: null,
  };
}
