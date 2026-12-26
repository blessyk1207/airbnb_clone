
"use client";

import dynamic from "next/dynamic";

const SwaggerUI = dynamic(
  () => import("swagger-ui-react").then((mod) => mod.default),
  { ssr: false }
);

const spec = {
  openapi: "3.0.0",
  info: {
    title: "Airbnb Clone API",
    version: "1.0.0",
    description:
      "API documentation for Airbnb Clone authentication and property services.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server",
    },
  ],
  tags: [
    {
      name: "Authentication",
      description: "User registration, login and logout",
    },
    {
      name: "Properties",
      description: "Property listing management",
    },
    {
      name: "Bookings",
      description: "Property reservation management",
    },
  ],

  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        description: "Creates a new guest account.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "Alex" },
                  email: {
                    type: "string",
                    format: "email",
                    example: "alex@example.com",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "password123",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Registration successful" },
          "400": { description: "Invalid registration details" },
          "409": { description: "Email already registered" },
          "500": { description: "Registration failed" },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login user",
        description: "Authenticates an existing user.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "alex@example.com",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "password123",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Login successful" },
          "400": { description: "Invalid details" },
          "401": { description: "Invalid credentials" },
          "500": { description: "Login failed" },
        },
      },
    },

    "/api/auth/logout": {
      post: {
        tags: ["Authentication"],
        summary: "Logout user",
        description: "Clears the authentication cookie.",
        responses: {
          "200": { description: "Logged out successfully" },
        },
      },
    },

    "/api/properties": {
      get: {
        tags: ["Properties"],
        summary: "Get all properties",
        description: "Fetch property listings with optional filters.",
        parameters: [
          {
            name: "location",
            in: "query",
            required: false,
            schema: { type: "string" },
            example: "Hyderabad",
          },
          {
            name: "maxPrice",
            in: "query",
            required: false,
            schema: { type: "number" },
            example: 3000,
          },
        ],
        responses: {
          "200": { description: "Properties fetched successfully" },
          "500": { description: "Failed to fetch properties" },
        },
      },

      post: {
        tags: ["Properties"],
        summary: "Create a property listing",
        description:
          "Creates a property listing for the logged-in user. The authentication cookie must be present.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "title",
                  "description",
                  "location",
                  "price",
                  "guests",
                  "bedrooms",
                  "bathrooms",
                  "images",
                ],
                properties: {
                  title: {
                    type: "string",
                    example: "Luxury Apartment in Hyderabad",
                  },
                  description: {
                    type: "string",
                    example:
                      "Beautiful modern apartment with spacious rooms and excellent amenities.",
                  },
                  location: {
                    type: "string",
                    example: "Hyderabad",
                  },
                  price: { type: "number", example: 2500 },
                  guests: { type: "integer", example: 4 },
                  bedrooms: { type: "integer", example: 2 },
                  bathrooms: { type: "integer", example: 2 },
                  images: {
                    type: "array",
                    items: { type: "string", format: "uri" },
                    example: [
                      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9",
                    ],
                  },
                  latitude: { type: "number", example: 17.385 },
                  longitude: { type: "number", example: 78.4867 },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Property created successfully" },
          "400": { description: "Invalid property details" },
          "401": { description: "Please login first" },
          "500": { description: "Failed to create property" },
        },
      },
    },

    "/api/bookings": {
      post: {
        tags: ["Bookings"],
        summary: "Create a booking",
        description: "Reserve a property for the authenticated user.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "propertyId",
                  "checkIn",
                  "checkOut",
                  "guests",
                ],
                properties: {
                  propertyId: {
                    type: "string",
                    example: "c",
                  },
                  checkIn: {
                    type: "string",
                    format: "date-time",
                    example: "2027-01-10T00:00:00.000Z",
                  },
                  checkOut: {
                    type: "string",
                    format: "date-time",
                    example: "2027-01-13T00:00:00.000Z",
                  },
                  guests: {
                    type: "integer",
                    example: 2,
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Booking successful" },
          "400": { description: "Invalid booking details" },
          "401": { description: "Please login first" },
          "403": { description: "Cannot book your own property" },
          "404": { description: "Property not found" },
          "409": { description: "Property already booked" },
          "500": { description: "Booking failed" },
        },
      },
    },
  },
};

export default function ApiDocs() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Airbnb Clone API
          </h1>
          <p className="mt-2 text-gray-500">
            Authentication and backend API documentation
          </p>
        </div>

        <div className="swagger-container">
          <SwaggerUI spec={spec} />
        </div>
      </div>

      <style jsx global>{`
        .swagger-container .swagger-ui {
          font-family: Arial, sans-serif;
        }

        .swagger-container .swagger-ui .topbar {
          display: none;
        }

        .swagger-container .swagger-ui .info {
          margin: 20px 0;
        }

        .swagger-container .swagger-ui .opblock {
          border-radius: 10px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          margin-bottom: 14px;
          overflow: hidden;
        }

        .swagger-container .swagger-ui .opblock-summary {
          padding: 12px;
        }

        .swagger-container .swagger-ui .btn {
          border-radius: 6px;
        }

        .swagger-container .swagger-ui .scheme-container {
          background: #f8fafc;
          box-shadow: none;
          padding: 15px;
        }
      `}</style>
    </main>
  );
}
