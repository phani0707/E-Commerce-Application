-- Database is created automatically by Docker. Tables are managed by SQLAlchemy.
-- This file seeds initial product data after tables are created.

-- Seed products (run after SQLAlchemy creates the schema)
INSERT INTO products (name, description, price, stock, image_url)
VALUES
  ('Wireless Headphones', 'Premium noise-cancelling headphones with 30hr battery life.', 89.99, 50, 'https://placehold.co/300x180?text=Headphones'),
  ('Mechanical Keyboard', 'Compact TKL keyboard with RGB backlighting.', 129.99, 30, 'https://placehold.co/300x180?text=Keyboard'),
  ('USB-C Hub', '7-in-1 hub with HDMI, USB 3.0, SD card reader.', 39.99, 100, 'https://placehold.co/300x180?text=USB+Hub'),
  ('Webcam 4K', 'Ultra HD webcam with built-in microphone.', 74.99, 25, 'https://placehold.co/300x180?text=Webcam'),
  ('Mouse Pad XL', 'Large desk mat with non-slip base, 90x40cm.', 19.99, 200, 'https://placehold.co/300x180?text=Mouse+Pad'),
  ('LED Desk Lamp', 'Touch-controlled lamp with USB charging port.', 34.99, 75, 'https://placehold.co/300x180?text=Desk+Lamp')
ON CONFLICT DO NOTHING;
