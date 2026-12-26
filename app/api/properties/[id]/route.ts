
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

// UPDATE VALIDATION
const updateSchema = z.object({
  title: z.string().min(5).optional(),
  description: z.string().min(10).optional(),
  location: z.string().min(2).optional(),
  price: z.number().positive().optional(),
  guests: z.number().int().positive().optional(),
  bedrooms: z.number().int().positive().optional(),
  bathrooms: z.number().int().positive().optional(),
  images: z.array(z.string().url()).min(1).optional(),
});

// GET PROPERTY (YOUR ORIGINAL CODE)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        host: {
          select: {
            id: true,
            name: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      property,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to fetch property" },
      { status: 500 }
    );
  }
}

// PATCH PROPERTY
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const property = await prisma.property.findUnique({
      where: { id },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Not found" },
        { status: 404 }
      );
    }

    if (property.hostId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const result = updateSchema.safeParse(await request.json());

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid details" },
        { status: 400 }
      );
    }

    const updated = await prisma.property.update({
      where: { id },
      data: result.data,
    });

    return NextResponse.json({
      success: true,
      property: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Update failed" },
      { status: 500 }
    );
  }
}

// DELETE PROPERTY
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const property = await prisma.property.findUnique({
      where: { id },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Not found" },
        { status: 404 }
      );
    }

    if (property.hostId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const activeBookings = await prisma.booking.count({
      where: {
        propertyId: id,
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
    });

    if (activeBookings > 0) {
      return NextResponse.json(
        {
          error: "Cancel active bookings before deleting this property",
        },
        { status: 409 }
      );
    }

    await prisma.$transaction([
      prisma.wishlist.deleteMany({
        where: { propertyId: id },
      }),
      prisma.review.deleteMany({
        where: { propertyId: id },
      }),
      prisma.property.delete({
        where: { id },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Property deleted",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Delete failed" },
      { status: 500 }
    );
  }
}
