
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const properties = await prisma.property.findMany({
      where: {
        hostId: user.id,
      },
      include: {
        _count: {
          select: {
            bookings: true,
            reviews: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      properties,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Unable to fetch host properties" },
      { status: 500 }
    );
  }
}
