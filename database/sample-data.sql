-- =======================================================
-- FirstCry Sample Data Initialization Script
-- =======================================================

-- 1. Users
USE firstcry_auth;
INSERT INTO users (email, password, full_name, phone, address, role) VALUES
('admin@firstcry.com', '$2a$10$wN2J.k1sP3Yx6qH3s8A36O6Hj0pM0O1D2Q3R4S5T6U7V8W9X0Y1Z2', 'FirstCry Administrator', '+91 9876543210', 'FirstCry Tower, Pune, MH', 'ROLE_ADMIN'),
('customer@firstcry.com', '$2a$10$7vNqA6vF0VwD8B5N6M3K8.wE1X0Y2Z3A4B5C6D7E8F9G0H1I2J3K', 'Pooja Sharma', '+91 9123456780', 'Flat 402, Lotus Residency, Mumbai', 'ROLE_CUSTOMER');

-- 2. Categories
USE firstcry_product;
INSERT INTO categories (name, slug, description, image_url) VALUES
('Baby Clothing', 'baby-clothing', 'Cute rompers, bodysuits, sleepsuits and party wear', 'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80'),
('Toys', 'toys', 'Safe educational toys, rattles, plush and learning games', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80'),
('Baby Care', 'baby-care', 'Gentle lotions, diapers, wipes, shampoos and skincare', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80'),
('Footwear', 'footwear', 'Soft booties, crib shoes, anti-slip first walkers and sandals', 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=600&q=80'),
('Nursery', 'nursery', 'Cozy cribs, bedding sets, swaddles, blankets and monitors', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80');

-- 3. Products
INSERT INTO products (name, description, price, original_price, discount_percent, category, brand, age_group, image_url, stock_quantity, rating, review_count, is_featured) VALUES
('Organic Cotton Bunny Ear Romper', 'Ultra-soft 100% GOTS certified organic combed cotton romper with adorable 3D bunny ears on hood.', 699.00, 999.00, 30, 'Baby Clothing', 'Babyhug', '0-6M', 'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80', 45, 4.9, 12, TRUE),
('Pastel Mint Floral Party Dress & Headband', 'Breathable cotton lined flare dress designed in soothing pastel mint and peach accents.', 849.00, 1299.00, 35, 'Baby Clothing', 'Kookie Kids', '6-12M', 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80', 30, 4.8, 8, TRUE),
('5-Pack Pure Cotton Printed Bodysuits', 'Everyday essential pack of 5 breathable unisex onesies with expandable lap shoulder necklines.', 1099.00, 1599.00, 31, 'Baby Clothing', 'Carters', '0-6M', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', 60, 4.9, 24, TRUE),
('Musical Activity Cube & Shape Sorter', '6-in-1 interactive sensory cube featuring animal melodies, bead maze, and shape matching blocks.', 1299.00, 1899.00, 32, 'Toys', 'Fisher-Price', '1-2Y', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 25, 4.8, 19, TRUE),
('Montessori Wooden Stacking Rainbow Rings', 'Safe non-toxic water-based colored smooth beechwood stacking tower.', 499.00, 799.00, 38, 'Toys', 'Shumee', '6-12M', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80', 40, 4.7, 15, FALSE),
('Super Soft Cuddle Elephant Plush Toy (40cm)', 'Hypoallergenic huggable plush elephant companion made with velvet-soft fur.', 799.00, 1199.00, 33, 'Toys', 'FirstCry Fun', 'All Ages', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80', 35, 4.9, 29, TRUE),
('Ultra-Absorptive Pants Diapers (Pack of 72)', 'Bubble-layer softness with 12-hour leak lock technology and wetness indicator strip.', 899.00, 1199.00, 25, 'Baby Care', 'Pampers', '0-6M', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80', 100, 4.9, 56, TRUE),
('Gentle Tear-Free Natural Baby Wash & Shampoo', 'Dermatologically tested 400ml wash enriched with chamomile and sweet almond oil.', 349.00, 449.00, 22, 'Baby Care', 'Sebamed', 'All Ages', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80', 80, 4.8, 33, FALSE),
('Pure Water Wipes (3 Packs x 80 Wipes)', '99% purified water wipes with organic calendula extracts, fragrance free.', 429.00, 599.00, 28, 'Baby Care', 'Mother Sparsh', 'All Ages', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80', 95, 4.9, 41, FALSE),
('Anti-Slip Soft Sole First Walker Pre-Shoes', 'Ergonomic flexible rubber bottom with breathable canvas upper.', 449.00, 699.00, 36, 'Footwear', 'Babyhug Shoes', '6-12M', 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80', 40, 4.7, 18, TRUE),
('Cozy Fleece Lined Booties with Hook & Loop', 'Warm knitted winter booties that stay securely on energetic kicking feet.', 399.00, 599.00, 33, 'Footwear', 'FirstStep', '0-6M', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 50, 4.8, 14, FALSE),
('Multi-Function Convertible Wooden Baby Crib', 'New Zealand pine wood crib that converts into toddler bed and study table.', 8999.00, 12999.00, 31, 'Nursery', 'LuvLap', 'All Ages', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', 12, 4.9, 9, TRUE),
('Muslin Cotton Swaddle Wraps (Pack of 3)', 'Generously sized 120x120cm pre-washed silky soft muslin swaddles.', 899.00, 1299.00, 31, 'Nursery', 'Aden & Anais', '0-6M', 'https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?auto=format&fit=crop&w=800&q=80', 55, 4.9, 21, TRUE);
