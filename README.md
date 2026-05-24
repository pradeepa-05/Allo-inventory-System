# Inventory Reservation System

A full-stack inventory reservation system built using Next.js, Prisma, PostgreSQL, Supabase, and Tailwind CSS.

This project supports:
- Product inventory management
- Multi-warehouse stock tracking
- Stock reservation
- Reservation confirmation
- Reservation release
- Reservation expiry handling
- Concurrency-safe transactions

---

# Features

## Product Management
- View products
- View warehouse-wise stock
- View available inventory

## Reservation System
- Reserve inventory
- Prevent overselling
- Confirm reservations
- Release reservations
- Expire reservations automatically

## Frontend Features
- Product listing page
- Reservation details page
- Countdown timer
- Confirm and cancel buttons
- Dynamic UI updates
- Error handling

---

# Tech Stack

- Next.js 15
- TypeScript
- Prisma ORM
- PostgreSQL
- Supabase
- Tailwind CSS

---

# Project Structure

app/
├── api/
│   ├── products/
│   ├── reservations/
│   └── cleanup-expired/
│
├── reservation/
│   └── [id]/
│
lib/
├── prisma.ts
│
prisma/
├── schema.prisma

---

# Setup Instructions

## 1. Clone Repository

git clone YOUR_GITHUB_REPO_URL

cd inventory-reservation-system

---

## 2. Install Dependencies

npm install

---

## 3. Configure Environment Variables

Create a local `.env` file for development. You can copy the example file:

cp .env.example .env

Then set the values:

DATABASE_URL="YOUR_DATABASE_URL"

DIRECT_URL="YOUR_DIRECT_DATABASE_URL"

For Netlify production deploys, add the same environment variables in your Netlify site settings:

- `DATABASE_URL`
- `DIRECT_URL`

If Netlify does not have these values, the app will fail to build or the API routes will return a 500 error.

---

## 4. Push Prisma Schema

npx prisma db push

---

## 5. Generate Prisma Client

npx prisma generate

---

## 6. Start Development Server

npm run dev

---

# API Endpoints

## Products

GET /api/products

Returns all products with warehouse inventory.

---

## Create Reservation

POST /api/reservations

Body:

{
  "productId": "PRODUCT_ID",
  "warehouseId": "WAREHOUSE_ID",
  "quantity": 1
}

---

## Get Reservation

GET /api/reservations/:id

Returns reservation details.

---

## Confirm Reservation

POST /api/reservations/:id/confirm

Confirms reservation and permanently deducts stock.

---

## Release Reservation

POST /api/reservations/:id/release

Cancels reservation and restores stock.

---

## Cleanup Expired Reservations

POST /api/cleanup-expired

Automatically releases expired reservations.

---

# Reservation Flow

1. User reserves inventory
2. Reserved stock increases
3. Reservation expires after timeout
4. User can:
   - Confirm reservation
   - Cancel reservation
5. Expired reservations are automatically released

---

# Concurrency Handling

Prisma transactions are used to ensure stock reservations are atomic and concurrency-safe.

This prevents:
- Overselling
- Race conditions
- Duplicate stock allocation

Example:

await prisma.$transaction(async (tx) => {
  ...
})

---

# Expiry Logic

Reservations include an `expiresAt` timestamp.

Expired reservations are cleaned using the cleanup-expired API.

The cleanup process:
- Finds expired reservations
- Restores reserved stock
- Updates reservation status to RELEASED

---

# UI Features

- Tailwind CSS UI
- Responsive product cards
- Reservation countdown timer
- Dynamic status updates
- Disabled buttons for unavailable stock

---

# Future Improvements

- Authentication
- Admin dashboard
- Redis queue cleanup
- Background cron jobs
- Order history
- Email notifications

---

# Deployment

Frontend:
- Vercel

Database:
- Supabase PostgreSQL


---

Output Images:
![alt text](image.png)

![alt text](image-1.png)

After clicking Confirm
![alt text](image-2.png)

After Clicking Cancel
![alt text](image-3.png)

# Author

Pradeepa Amara