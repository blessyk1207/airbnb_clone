
"use client";

import { useEffect, useState } from "react";
import { Search, Menu, UserCircle, Heart, Star } from "lucide-react";
import Link from "next/link";

interface Property {
  id: string;
  title: string;
  description: string;
  location: string;
  price: string | number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  images: string[];
}

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProperties() {
      try {
        const response = await fetch("/api/properties");

        if (!response.ok) {
          throw new Error("Failed to load properties");
        }

        const data = await response.json();
        setProperties(data.properties);
      } catch (err) {
        setError("Unable to load properties.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, []);

  return (
    <main className="min-h-screen bg-white text-neutral-900">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b bg-white px-8 py-5">

        <h1 className="text-2xl font-bold text-rose-500">
          airbnb
        </h1>

        <div className="hidden md:flex items-center gap-6 rounded-full border px-6 py-3 shadow-sm">
          <span>Anywhere</span>
          <span className="border-l pl-4">Any week</span>
          <span className="border-l pl-4 text-gray-400">
            Add guests
          </span>
          <button className="rounded-full bg-rose-500 p-2 text-white">
            <Search size={18} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button className="text-sm font-medium">
            Airbnb your home
          </button>

          <button className="flex items-center gap-2 rounded-full border p-2">
            <Menu size={18} />
            <UserCircle size={24} />
          </button>
        </div>
      </nav>

      {/* Categories */}
      <section className="flex gap-10 overflow-x-auto px-8 py-6">
        {[
          "Amazing views",
          "Beachfront",
          "Cabins",
          "Design",
          "Countryside",
          "Luxury",
        ].map((category) => (
          <div
            key={category}
            className="cursor-pointer whitespace-nowrap border-b-2 border-transparent pb-2 text-sm text-gray-500 hover:border-black hover:text-black"
          >
            {category}
          </div>
        ))}
      </section>

      {/* Property listings */}
      <section className="grid grid-cols-1 gap-8 px-8 pb-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

        {loading && (
          <p className="col-span-full text-center text-gray-500">
            Loading properties...
          </p>
        )}

        {!loading && error && (
          <p className="col-span-full text-center text-red-500">
            {error}
          </p>
        )}

        {!loading && !error && properties.length === 0 && (
          <p className="col-span-full py-16 text-center text-gray-500">
            No properties available yet. Be the first to host!
          </p>
        )}

        {!loading && !error && properties.map((property) => (
          <Link
            href={`/properties/${property.id}`}
            key={property.id}
            className="group block cursor-pointer"
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
              {property.images.length > 0 ? (
                <div className="flex h-full gap-2 overflow-x-auto">
                  {property.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${property.title} ${index + 1}`}
                      className="h-full min-w-full object-cover"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">
                  No image available
                </div>
              )}

              <button
  onClick={async (event) => {
    event.preventDefault();
    event.stopPropagation();

    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId: property.id }),
    });
  }}
  aria-label="Save property"
  className="absolute right-3 top-3 text-white"
>
  <Heart />
</button>
            </div>

            <div className="mt-3 flex justify-between gap-2">
              <h2 className="font-semibold">
                {property.location}
              </h2>

              <div className="flex items-center gap-1 text-sm">
                <Star size={14} fill="black" />
                New
              </div>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {property.title}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {property.guests} guests · {property.bedrooms} bedrooms
            </p>

            <p className="mt-2 text-sm">
              <strong>
                ₹{Number(property.price).toLocaleString("en-IN")}
              </strong>{" "}
              night
            </p>

          </Link>
        ))}

      </section>
    </main>
  );
}
