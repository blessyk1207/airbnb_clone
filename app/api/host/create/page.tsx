
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateProperty() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    price: "",
    guests: "2",
    bedrooms: "1",
    bathrooms: "1",
    images: "",
  });

  function update(key: string, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          guests: Number(form.guests),
          bedrooms: Number(form.bedrooms),
          bathrooms: Number(form.bathrooms),
          images: form.images.split(",").map((image) => image.trim()).filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Unable to create property");

      router.push("/host/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    ["title", "Property title", "Modern apartment in Hyderabad"],
    ["location", "Location", "Hyderabad, India"],
    ["price", "Price per night (₹)", "2500"],
    ["guests", "Maximum guests", "4"],
    ["bedrooms", "Bedrooms", "2"],
    ["bathrooms", "Bathrooms", "2"],
    ["images", "Image URLs (comma separated)", "https://example.com/image.jpg"],
  ];

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold">List your property</h1>
      <p className="mt-2 text-gray-500">Share your space with travellers.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {fields.map(([key, label, placeholder]) => (
          <label key={key} className="block text-sm font-medium">
            {label}
            <input
              required
              type={key === "price" || ["guests", "bedrooms", "bathrooms"].includes(key) ? "number" : "text"}
              min={key === "price" || ["guests", "bedrooms", "bathrooms"].includes(key) ? 1 : undefined}
              value={form[key as keyof typeof form]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              className="mt-2 w-full rounded-lg border p-3"
            />
          </label>
        ))}

        <label className="block text-sm font-medium">
          Description
          <textarea
            required
            minLength={10}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            className="mt-2 min-h-32 w-full rounded-lg border p-3"
            placeholder="Describe your property..."
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          disabled={loading}
          className="w-full rounded-lg bg-rose-500 p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Publishing..." : "Publish property"}
        </button>
      </form>
    </main>
  );
}
