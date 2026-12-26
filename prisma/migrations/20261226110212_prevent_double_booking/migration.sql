-- This is an empty migration.

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Booking"
ADD CONSTRAINT "no_overlapping_property_bookings"
EXCLUDE USING gist (
  "propertyId" WITH =,
  tstzrange("checkIn", "checkOut", '[)') WITH &&
)
WHERE ("status" IN ('PENDING', 'CONFIRMED'));
