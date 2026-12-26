
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Booking {
  id: string;
  checkIn: string;
  checkOut: string;
  totalPrice: string;
  status: string;
  property: {
    id: string;
    title: string;
    location: string;
    images: string[];
  };
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/bookings")
      .then(async (response) => {
        if (!response.ok) throw new Error("Please log in to view bookings");
        return response.json();
      })
      .then((data) => setBookings(data.bookings))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-10">Loading bookings...</p>;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold">My trips</h1>

      {bookings.length === 0 ? (
        <p className="mt-8 text-gray-500">You haven't booked any stays yet.</p>
      ) : (
        <div className="mt-8 space-y-5">
          {bookings.map((booking) => (
            <article key={booking.id} className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row">
              <img
                src={booking.property.images[0] || ""}
                alt={booking.property.title}
                className="h-40 w-full rounded-lg object-cover sm:w-52"
              />
              <div className="flex-1">
                <h2 className="text-xl font-semibold">{booking.property.title}</h2>
                <p className="text-gray-500">{booking.property.location}</p>
                <p className="mt-3 text-sm">
                  {new Date(booking.checkIn).toLocaleDateString()} –{" "}
                  {new Date(booking.checkOut).toLocaleDateString()}
                </p>
                <p className="mt-2 font-semibold">
                  ₹{Number(booking.totalPrice).toLocaleString("en-IN")}
                </p>
                <p className="mt-2 text-sm">Status: {booking.status}</p>
                <Link href={`/properties/${booking.property.id}`} className="mt-3 inline-block text-rose-500">
                  View property
                </Link>
                {["PENDING", "CONFIRMED"].includes(booking.status) && (
  <button
    onClick={async () => {
      if (!confirm("Cancel this booking?")) return;

      const response = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
      });

      if (response.ok) {
        setBookings((items) =>
          items.map((item) =>
            item.id === booking.id
              ? { ...item, status: "CANCELLED" }
              : item
          )
        );
      } else {
        alert("Unable to cancel booking");
      }
    }}
    className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600"
  >
    Cancel booking
  </button>
)}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
