
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Users,
  BedDouble,
  Bath,
  Star,
} from "lucide-react";

interface Property {
  id: string;
  title: string;
  description: string;
  location: string;
  price: string;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  host: {
    id: string;
    name: string;
  };
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    user: { name: string };
  }[];
}

function PropertyDetailsContent() {
  const params = useParams<{ id: string }>();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");

  useEffect(() => {
    async function fetchProperty() {
      try {
        const response = await fetch(`/api/properties/${params.id}`);

        if (!response.ok) throw new Error();

        const data = await response.json();
        setProperty(data.property);
      } catch {
        setError("Unable to find this property.");
      } finally {
        setLoading(false);
      }
    }

    fetchProperty();
  }, [params.id]);

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.round(
            (new Date(checkOut).getTime() -
              new Date(checkIn).getTime()) /
              86400000
          )
        )
      : 0;

  const totalPrice = property
    ? Number(property.price) * nights
    : 0;

  async function handleBooking() {
    if (!checkIn || !checkOut || !property) return;

    setBookingLoading(true);
    setBookingMessage("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          propertyId: property.id,
          checkIn: new Date(
            `${checkIn}T00:00:00.000Z`
          ).toISOString(),
          checkOut: new Date(
            `${checkOut}T00:00:00.000Z`
          ).toISOString(),
          guests,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Booking failed");
      }

      setBookingMessage("Booking confirmed successfully!");
    } catch (err) {
      setBookingMessage(
        err instanceof Error ? err.message : "Booking failed"
      );
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return <div className="p-20 text-center">Loading...</div>;
  }

  if (error || !property) {
    return (
      <div className="p-20 text-center">
        Property not found.
        <Link href="/" className="block text-rose-500">
          Go home
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Link
        href="/"
        className="mb-6 flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={18} />
        Back to homes
      </Link>

      <h1 className="text-3xl font-bold">
        {property.title}
      </h1>

      <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
        <MapPin size={16} />
        {property.location}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
        {property.images.map((image, index) => (
          <img
            key={index}
            src={image}
            alt={property.title}
            className="h-72 w-full rounded-xl object-cover"
          />
        ))}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_350px]">
        <section>
          <h2 className="text-2xl font-semibold">
            Hosted by {property.host.name}
          </h2>

          <div className="mt-5 flex flex-wrap gap-6 text-gray-600">
            <span>
              <Users size={16} className="inline" />
              {" "}{property.guests} guests
            </span>

            <span>
              <BedDouble size={16} className="inline" />
              {" "}{property.bedrooms} bedrooms
            </span>

            <span>
              <Bath size={16} className="inline" />
              {" "}{property.bathrooms} bathrooms
            </span>
          </div>

          <hr className="my-8" />

          <h3 className="text-xl font-semibold">
            About this place
          </h3>

          <p className="mt-4 leading-7 text-gray-600">
            {property.description}
          </p>

          <hr className="my-8" />

          <h3 className="text-xl font-semibold">
            Guest reviews
          </h3>

          {property.reviews.length === 0 ? (
            <p className="mt-3 text-gray-500">
              No reviews yet.
            </p>
          ) : (
            property.reviews.map((review) => (
              <div
                key={review.id}
                className="mt-4 rounded-xl border p-4"
              >
                <p className="font-semibold">
                  {review.user.name}
                </p>

                <p>
                  <Star size={14} className="inline" />
                  {" "}{review.rating}/5
                </p>

                <p className="mt-2 text-gray-600">
                  {review.comment}
                </p>
              </div>
            ))
          )}
        </section>

        {/* Booking Card */}
        <aside className="h-fit rounded-xl border p-6 shadow-sm">
          <h2 className="text-2xl font-bold">
            ₹{Number(property.price).toLocaleString("en-IN")}
            <span className="text-sm font-normal text-gray-500">
              {" "}/ night
            </span>
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <label className="text-sm">
              CHECK-IN
              <input
                type="date"
                value={checkIn}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  setBookingMessage("");
                }}
                className="mt-1 w-full rounded-lg border p-2"
              />
            </label>

            <label className="text-sm">
              CHECK-OUT
              <input
                type="date"
                value={checkOut}
                min={checkIn || new Date().toISOString().slice(0, 10)}
                onChange={(e) => {
                  setCheckOut(e.target.value);
                  setBookingMessage("");
                }}
                className="mt-1 w-full rounded-lg border p-2"
              />
            </label>
          </div>

          <label className="mt-4 block text-sm">
            GUESTS
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border p-3"
            >
              {Array.from(
                { length: property.guests },
                (_, i) => i + 1
              ).map((number) => (
                <option key={number} value={number}>
                  {number} {number === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </label>

          {nights > 0 && (
            <div className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>
                  ₹{Number(property.price).toLocaleString("en-IN")} × {nights} nights
                </span>

                <span>
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>

              <hr />

              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleBooking}
            disabled={
              bookingLoading ||
              !checkIn ||
              !checkOut ||
              nights < 1
            }
            className="mt-6 w-full rounded-lg bg-rose-500 p-3 font-semibold text-white disabled:opacity-50"
          >
            {bookingLoading ? "Booking..." : "Reserve"}
          </button>

          <p className="mt-3 text-center text-sm text-gray-500">
            You won't be charged yet.
          </p>

          {bookingMessage && (
            <p className="mt-4 rounded-lg bg-gray-100 p-3 text-center text-sm">
              {bookingMessage}
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}

// Suspense Wrapper
export default function PropertyDetails() {
  return (
    <Suspense
      fallback={
        <div className="p-20 text-center">
          Loading property details...
        </div>
      }
    >
      <PropertyDetailsContent />
    </Suspense>
  );
}
