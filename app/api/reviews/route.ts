
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

const reviewSchema = z.object({
  propertyId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const result = reviewSchema.safeParse(await request.json());

    if (!result.success) {
      return NextResponse.json({ error: "Invalid review details" }, { status: 400 });
    }

    const { propertyId, rating, comment } = result.data;

    const completedBooking = await prisma.booking.findFirst({
      where: {
        guestId: user.id,
        propertyId,
        status: "COMPLETED",
      },
    });

    if (!completedBooking) {
      return NextResponse.json(
        { error: "Only guests with completed bookings can review a property" },
        { status: 403 }
      );
    }

    const review = await prisma.review.upsert({
      where: {
        userId_propertyId: {
          userId: user.id,
          propertyId,
        },
      },
      update: { rating, comment },
      create: {
        userId: user.id,
        propertyId,
        rating,
        comment,
      },
    });

    return NextResponse.json({ success: true, review });
  } catch {
    return NextResponse.json({ error: "Review submission failed" }, { status: 500 });
  }
}
