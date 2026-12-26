
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

const propertySchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  location: z.string().min(2),
  price: z.number().positive(),
  guests: z.number().int().positive(),
  bedrooms: z.number().int().positive(),
  bathrooms: z.number().int().positive(),
  images: z.array(z.string().url()).min(1),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

// GET: Fetch property listings
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const location = searchParams.get("location");
    const maxPrice = searchParams.get("maxPrice");

    const properties = await prisma.property.findMany({
      where: {
        ...(location && {
          location: {
            contains: location,
            mode: "insensitive",
          },
        }),
        ...(maxPrice &&
          Number.isFinite(Number(maxPrice)) &&
          Number(maxPrice) > 0 && {
            price: {
              lte: Number(maxPrice),
            },
          }),
      },
      include: {
        host: {
          select: {
            id: true,
            name: true,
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
      { error: "Failed to fetch properties" },
      { status: 500 }
    );
  }
}

// POST: Create a property listing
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
    const result = propertySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid property details", details: result.error.issues },
        { status: 400 }
      );
    }

    const property = await prisma.$transaction(async (tx) => {
      const created = await tx.property.create({
        data: {
          ...result.data,
          price: result.data.price,
          hostId: user.id,
        },
      });

      if (user.role === "GUEST") {
        await tx.user.update({
          where: { id: user.id },
          data: { role: "HOST" },
        });
      }

      return created;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Property created successfully",
        property,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to create property" },
      { status: 500 }
    );
  }
}
