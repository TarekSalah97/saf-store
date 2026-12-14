-- Runs once when the Postgres volume is first created.
-- "saf" (default DB) holds storefront data (waitlist); "medusa" holds the store backend.
CREATE DATABASE medusa OWNER saf;
