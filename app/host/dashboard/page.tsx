
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  Plus,
  CalendarDays,
  Star,
} from "lucide-react";

interface Property {
  id: string;
  title: string;
  location: string;
  price: string;
  images: string[];
  _count: {
    bookings: number;
    reviews: number;
  };
}

export default function HostDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProperties() {
      try {
        const response = await fetch("/api/host/properties");

        if (response.ok) {
          const data = await response.json();
          setProperties(data.properties);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadProperties();
  }, []);

  const totalBookings = properties.reduce(
    (sum, property) => sum + property._count.bookings,
    0
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">

      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Host Dashboard
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your Airbnb properties.
            </p>
          </div>

          <Link
            href="/host/create"
            className="flex items-center gap-2 rounded-lg bg-rose-500 px-5 py-3 font-semibold text-white"
          >
            <Plus size={18} />
            Add Property
          </Link>
        </div>

        {/* Statistics */}
        <section className="mt-10 grid gap-5 sm:grid-cols-3">

          <div className="rounded-xl border bg-white p-6">
            <Home className="text-rose-500" />
            <p className="mt-4 text-gray-500">
              Total Properties
            </p>
            <h2 className="mt-1 text-3xl font-bold">
              {properties.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6">
            <CalendarDays className="text-rose-500" />
            <p className="mt-4 text-gray-500">
              Total Bookings
            </p>
            <h2 className="mt-1 text-3xl font-bold">
              {totalBookings}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6">
            <Star className="text-rose-500" />
            <p className="mt-4 text-gray-500">
              Total Reviews
            </p>
            <h2 className="mt-1 text-3xl font-bold">
              {properties.reduce(
                (sum, property) =>
                  sum + property._count.reviews,
                0
              )}
            </h2>
          </div>

        </section>

        {/* Property Listings */}
        <section className="mt-12">

          <h2 className="text-xl font-bold">
            Your Properties
          </h2>

          {loading ? (
            <p className="mt-6 text-gray-500">
              Loading properties...
            </p>
          ) : properties.length === 0 ? (
            <div className="mt-6 rounded-xl border bg-white p-10 text-center">
              <Home size={40} className="mx-auto text-gray-400" />

              <h3 className="mt-4 font-semibold">
                No properties listed yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Start hosting by adding your first property.
              </p>

              <Link
                href="/host/create"
                className="mt-5 inline-block rounded-lg bg-rose-500 px-5 py-3 text-white"
              >
                Create Listing
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {properties.map((property) => (
                <div
                  key={property.id}
                  className="overflow-hidden rounded-xl border bg-white"
                >

                  <img
                    src={property.images[0] || ""}
                    alt={property.title}
                    className="h-52 w-full object-cover"
                  />

                  <div className="p-5">

                    <h3 className="font-bold">
                      {property.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {property.location}
                    </p>

                    <p className="mt-3 font-semibold">
                      ₹{Number(property.price).toLocaleString("en-IN")} / night
                    </p>

                    <div className="mt-4 flex justify-between text-sm text-gray-500">
                      <span>
                        {property._count.bookings} bookings
                      </span>
                      <span>
                        {property._count.reviews} reviews
                      </span>
                    </div>

                    <Link
                      href={`/properties/${property.id}`}
                      className="mt-5 block rounded-lg border p-2 text-center text-sm font-semibold hover:bg-gray-50"
                    >
                      View Property
                    </Link>

<button
  onClick={async () => {
    if (!confirm("Delete this property?")) return;

    const response = await fetch(
      `/api/properties/${property.id}`,
      {
        method: "DELETE",
      }
    );

    if (response.ok) {
      setProperties((items) =>
        items.filter((p) => p.id !== property.id)
      );
    } else {
      alert((await response.json()).error);
    }
  }}
  className="mt-3 w-full rounded-lg border border-red-200 p-2 text-red-600"
>
  Delete Listing
</button>


                  </div>
                </div>
              ))}

            </div>
          )}

        </section>

      </div>
    </main>
  );
}
