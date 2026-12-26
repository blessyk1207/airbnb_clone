# 🏡 Airbnb Clone

A full-stack Airbnb-inspired property rental platform built with **Next.js, TypeScript, Tailwind CSS, Prisma ORM, and PostgreSQL**.

This project demonstrates modern full-stack web development through property management, booking workflows, user interactions, and database integration.

## ✨ Features

### 🏠 Property Listings
- Browse available properties.
- View property details, images, location, and pricing.
- Create and manage property listings.
- Edit and delete existing properties.

### 📅 Booking Management
- Reserve properties with check-in and check-out dates.
- Calculate booking prices based on stay duration.
- View personal booking history.
- Cancel eligible bookings.
- Track booking status.

### ❤️ Wishlist
- Save favourite properties.
- Retrieve saved properties.
- Remove properties from wishlist.

### ⭐ Reviews & Ratings
- Submit ratings from 1 to 5 stars.
- Write property reviews.
- Update existing reviews.
- Allow reviews from guests with completed bookings.

### 📊 Host Dashboard
- View hosted properties.
- Monitor total bookings and reviews.
- Manage property listings.
- Access property creation functionality.

### 🔐 Authentication & Authorization
- User authentication.
- Protected API endpoints.
- Property ownership verification.
- Role-based authorization.

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| Next.js | Full-stack framework |
| React.js | Frontend |
| TypeScript | Programming language |
| Tailwind CSS | Styling |
| PostgreSQL | Database |
| Prisma ORM | Database access |
| Zod | Input validation |
| Lucide React | Icons |

## 📂 Project Structure

```text
airbnb-clone/
├── app/
│   ├── api/
│   │   ├── bookings/
│   │   ├── host/
│   │   ├── properties/
│   │   ├── reviews/
│   │   └── wishlist/
│   ├── bookings/
│   ├── host/
│   ├── properties/
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── lib/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/blessyk1207/airbnb_clone.git
```

### 2. Navigate to the project directory

```bash
cd airbnb_clone
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="your_postgresql_connection_string"
```

Add any other environment variables required by your authentication and application configuration.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Apply database migrations

```bash
npx prisma migrate dev
```

### 7. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## 🔌 API Overview

| Endpoint | Method | Description |
|---|---|---|
| `/api/properties` | GET | Retrieve properties |
| `/api/properties/[id]` | GET | Retrieve property details |
| `/api/properties/[id]` | PATCH | Update a property |
| `/api/properties/[id]` | DELETE | Delete a property |
| `/api/bookings` | GET | Retrieve user bookings |
| `/api/bookings` | POST | Create a booking |
| `/api/bookings/[id]` | PATCH | Cancel a booking |
| `/api/wishlist` | GET | Retrieve wishlist |
| `/api/wishlist` | POST | Add a property to wishlist |
| `/api/wishlist` | DELETE | Remove a property from wishlist |
| `/api/reviews` | POST | Submit or update a review |

## 🔒 Security

- Environment files excluded from Git.
- Authentication checks on protected endpoints.
- Property ownership validation.
- Input validation using Zod.
- Booking and review authorization checks.

## 👩‍💻 Author

**Blessy Kalyanapu**

GitHub: [@blessyk1207](https://github.com/blessyk1207)

---

⭐ Developed as a full-stack web development project to demonstrate frontend development, backend API design, database integration, and application architecture.