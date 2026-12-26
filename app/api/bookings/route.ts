
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

const bookingSchema = z.object({
  propertyId: z.string().min(1),
  checkIn: z.iso.datetime(),
  checkOut: z.iso.datetime(),
  guests: z.number().int().positive(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const bookings = await prisma.booking.findMany({
      where: { guestId: user.id },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            location: true,
            images: true,
            price: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Unable to fetch bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = bookingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid booking details" },
        { status: 400 }
      );
    }

    const { propertyId, checkIn, checkOut, guests } = result.data;

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (end <= start) {
      return NextResponse.json(
        { error: "Check-out must be after check-in" },
        { status: 400 }
      );
    }

    const nights = Math.round(
      (end.getTime() - start.getTime()) /
      (1000 * 60 * 60 * 24)
    );

    if (nights < 1) {
      return NextResponse.json(
        { error: "Minimum booking is one night" },
        { status: 400 }
      );
    }

    if (start < new Date()) {
      return NextResponse.json(
        { error: "Check-in date cannot be in the past" },
        { status: 400 }
      );
    }

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 }
      );
    }

    if (property.hostId === user.id) {
      return NextResponse.json(
        { error: "You cannot book your own property" },
        { status: 403 }
      );
    }

    if (guests > property.guests) {
      return NextResponse.json(
        { error: "Guest capacity exceeded" },
        { status: 400 }
      );
    }

    const totalPrice = Number(property.price) * nights;

    const booking = await prisma.booking.create({
      data: {
        propertyId,
        guestId: user.id,
        checkIn: start,
        checkOut: end,
        guests,
        totalPrice,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Booking successful!",
        booking,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error(error);

    // PostgreSQL exclusion constraint violation
    const err = error as {
      code?: string;
      meta?: { code?: string };
      cause?: { code?: string };
    };

    const codes = [
      err.code,
      err.meta?.code,
      err.cause?.code,
    ];

    if (codes.includes("23P01")) {
      return NextResponse.json(
        { error: "Property is already booked for these dates" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Booking failed" },
      { status: 500 }
    );
  }
}
