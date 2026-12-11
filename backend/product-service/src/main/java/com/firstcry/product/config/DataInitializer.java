package com.firstcry.product.config;

import com.firstcry.product.entity.Category;
import com.firstcry.product.entity.Product;
import com.firstcry.product.entity.Review;
import com.firstcry.product.repository.CategoryRepository;
import com.firstcry.product.repository.ProductRepository;
import com.firstcry.product.repository.ReviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Override
    public void run(String... args) throws Exception {
        List<Category> requiredCategories = Arrays.asList(
                new Category("Baby Clothing", "baby-clothing", "Soft organic rompers, bodysuits and sleepsuits for newborns", "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80"),
                new Category("Boys Clothing", "boys-clothing", "Trendy tees, denim joggers, dungarees and festive sets for boys", "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80"),
                new Category("Girls Clothing", "girls-clothing", "Floral frocks, tulle party dresses, skirts and cozy cardigans", "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=600&q=80"),
                new Category("Baby Footwear", "baby-footwear", "Soft fleece booties, crib shoes and anti-slip first walkers", "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=600&q=80"),
                new Category("Kids Footwear", "kids-footwear", "Breathable velcro sneakers, sporty sandals and school shoes", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"),
                new Category("Baby Toys", "baby-toys", "Rattles, cuddle plushies, teething rings and stroller toys", "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80"),
                new Category("Educational Toys", "educational-toys", "Montessori wooden blocks, activity cubes and puzzle boards", "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80"),
                new Category("Baby Care", "baby-care", "Gentle bath essentials, water wipes, grooming and hygiene kits", "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80"),
                new Category("Baby Skincare", "baby-skincare", "Dermatologist-tested moisturizing lotions, massage oils and creams", "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80"),
                new Category("Feeding Products", "feeding-products", "Anti-colic bottles, silicone bibs, high chairs and sterilizers", "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80"),
                new Category("Diapers", "diapers", "Ultra-absorbent pant diapers, cloth diapers and rash-free liners", "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80"),
                new Category("Baby Bedding", "baby-bedding", "Muslin swaddles, organic crib sheets, quilts and sleeping bags", "https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?auto=format&fit=crop&w=600&q=80"),
                new Category("Nursery Products", "nursery-products", "Convertible wooden cribs, baby monitors, mobiles and storage", "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80"),
                new Category("Kids Accessories", "kids-accessories", "Cute backpacks, sunglasses, hair clips, caps and socks", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"),
                new Category("New Arrivals", "new-arrivals", "Latest seasonal drops for newborns, toddlers and kids", "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80"),
                new Category("Best Sellers", "best-sellers", "Parent-favorite top rated essentials loved by families", "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80")
        );

        for (Category cat : requiredCategories) {
            if (categoryRepository.findByName(cat.getName()).isEmpty()) {
                categoryRepository.save(cat);
            }
        }
        logger.info("Verified all 16 FirstCry categories in database");

        if (productRepository.count() == 0) {
            List<Product> products = new ArrayList<>();

            products.add(makeProduct("Organic Cotton Bunny Ear Romper",
                    "Ultra-soft 100% GOTS certified organic combed cotton romper with adorable 3D bunny ears on hood and easy snap buttons.",
                    "699.00", "999.00", 30, "Baby Clothing", "Babyhug", "0-6M",
                    "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
                    45, 4.9, 18, true, true, true, false));

            products.add(makeProduct("5-Pack Pure Cotton Printed Bodysuits",
                    "Everyday essential pack of 5 breathable unisex onesies with expandable lap shoulder necklines and nickel-free snaps.",
                    "1099.00", "1599.00", 31, "Baby Clothing", "Carter's", "0-6M",
                    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
                    60, 4.9, 24, true, false, true, false));

            products.add(makeProduct("Boys Denim Dungaree & Striped Tee Set",
                    "Comfortable stretch cotton denim dungaree paired with a soft navy striped T-shirt for active toddlers.",
                    "949.00", "1399.00", 32, "Boys Clothing", "Babyhug", "1-2Y",
                    "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
                    38, 4.8, 16, true, true, false, true));

            products.add(makeProduct("Boys Cotton Polo & Shorts Play Set",
                    "Breathable pique cotton collared polo shirt and elastic-waist chino shorts ideal for warm playtime.",
                    "749.00", "1099.00", 32, "Boys Clothing", "Pine Kids", "2-4Y",
                    "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80",
                    42, 4.7, 11, false, false, false, true));

            products.add(makeProduct("Girls Blossom Floral Party Dress & Headband",
                    "Breathable cotton-lined flare dress in soft pastel tones with a matching floral elastic headband.",
                    "849.00", "1299.00", 35, "Girls Clothing", "Kookie Kids", "6-12M",
                    "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80",
                    30, 4.9, 21, true, true, true, false));

            products.add(makeProduct("Girls Tulle Twirl Princess Frock",
                    "Dreamy layered tulle dress with pure cotton inner lining and satin ribbon bow for birthdays and celebrations.",
                    "1199.00", "1699.00", 29, "Girls Clothing", "Mark & Mia", "2-4Y",
                    "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
                    25, 4.8, 14, false, true, false, true));

            products.add(makeProduct("Anti-Slip Soft Sole First Walker Pre-Shoes",
                    "Ergonomic flexible rubber bottom with breathable canvas upper designed to support natural foot development.",
                    "449.00", "699.00", 36, "Baby Footwear", "Babyhug Shoes", "6-12M",
                    "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80",
                    40, 4.7, 18, true, false, true, false));

            products.add(makeProduct("Cozy Fleece Lined Newborn Booties",
                    "Warm knitted booties with adjustable hook-and-loop strap that stay securely on tiny kicking feet.",
                    "399.00", "599.00", 33, "Baby Footwear", "FirstStep", "0-6M",
                    "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
                    50, 4.8, 14, false, false, false, true));

            products.add(makeProduct("Kids Lightweight Velcro Sport Sneakers",
                    "Cushioned EVA sole running sneakers with dual velcro straps for easy slip-on everyday comfort.",
                    "899.00", "1299.00", 31, "Kids Footwear", "Cute Walk", "2-4Y",
                    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
                    34, 4.8, 19, true, true, false, true));

            products.add(makeProduct("Super Soft Cuddle Elephant Plush Toy (40cm)",
                    "Hypoallergenic huggable plush elephant companion made with velvet-soft fur and baby-safe embroidered eyes.",
                    "799.00", "1199.00", 33, "Baby Toys", "FirstCry Fun", "All Ages",
                    "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
                    35, 4.9, 29, true, true, true, false));

            products.add(makeProduct("Musical Activity Cube & Shape Sorter",
                    "6-in-1 interactive sensory cube featuring animal melodies, bead maze, gear rotation, and shape matching blocks.",
                    "1299.00", "1899.00", 32, "Educational Toys", "Fisher-Price", "1-2Y",
                    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
                    25, 4.8, 22, true, true, true, false));

            products.add(makeProduct("Montessori Wooden Stacking Rainbow Rings",
                    "Non-toxic water-based colored smooth beechwood stacking tower for fine motor skills and spatial reasoning.",
                    "499.00", "799.00", 38, "Educational Toys", "Shumee", "6-12M",
                    "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
                    40, 4.7, 15, false, false, false, true));

            products.add(makeProduct("Pure Water Baby Wipes (3 Packs x 80 Wipes)",
                    "99% purified water wipes with organic calendula extracts, fragrance free and gentle on newborn delicate skin.",
                    "429.00", "599.00", 28, "Baby Care", "Mother Sparsh", "All Ages",
                    "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80",
                    95, 4.9, 41, false, false, true, false));

            products.add(makeProduct("Gentle Tear-Free Baby Wash & Lotion Combo",
                    "Dermatologically tested pH 5.5 wash and moisturizing lotion enriched with chamomile and sweet almond oil.",
                    "549.00", "749.00", 27, "Baby Skincare", "Sebamed", "All Ages",
                    "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
                    72, 4.9, 36, true, true, true, false));

            products.add(makeProduct("BPA-Free Anti-Colic Feeding Bottle Set (2x260ml)",
                    "Natural latch wide-neck feeding bottles with dual anti-colic valve nipples and spill-proof travel caps.",
                    "649.00", "899.00", 28, "Feeding Products", "Philips Avent", "0-6M",
                    "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
                    48, 4.8, 27, true, false, true, true));

            products.add(makeProduct("Ultra-Absorptive Pants Diapers (Pack of 72)",
                    "Bubble-layer softness with 12-hour leak lock technology and wetness indicator strip, enriched with aloe vera.",
                    "899.00", "1199.00", 25, "Diapers", "Pampers", "0-6M",
                    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
                    100, 4.9, 56, true, true, true, false));

            products.add(makeProduct("Muslin Cotton Swaddle Wraps (Pack of 3)",
                    "Generously sized 120x120cm pre-washed silky soft breathable muslin swaddles with woodland prints.",
                    "899.00", "1299.00", 31, "Baby Bedding", "Aden & Anais", "0-6M",
                    "https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?auto=format&fit=crop&w=800&q=80",
                    55, 4.9, 21, true, false, false, true));

            products.add(makeProduct("Multi-Function Convertible Wooden Baby Crib",
                    "New Zealand pine wood crib that converts into toddler bed and study table with 3-position mattress support.",
                    "8999.00", "12999.00", 31, "Nursery Products", "LuvLap", "All Ages",
                    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
                    12, 4.9, 13, true, true, false, false));

            products.add(makeProduct("Cute Panda Plush Preschool Backpack",
                    "Lightweight water-resistant toddler backpack with padded shoulder straps and front snack pocket.",
                    "599.00", "899.00", 33, "Kids Accessories", "Babyhug", "2-4Y",
                    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
                    44, 4.7, 17, false, true, false, true));

            products.add(makeProduct("Pastel Cloud Knit Newborn Gift Hamper (7 Pcs)",
                    "Curated newborn welcome box including organic blanket, cap, mittens, booties, bib and romper.",
                    "1499.00", "2199.00", 32, "New Arrivals", "FirstCry Signature", "0-6M",
                    "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
                    28, 5.0, 12, true, true, false, true));

            products.add(makeProduct("All-Season Cotton Hooded Bath Towel & Washcloths",
                    "Super absorbent 450 GSM bamboo-cotton hooded bath towel set gentle on sensitive baby skin.",
                    "699.00", "999.00", 30, "Best Sellers", "Chicco", "0-6M",
                    "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
                    65, 4.9, 38, true, true, true, false));

            List<Product> savedProducts = productRepository.saveAll(products);
            logger.info("Initialized {} FirstCry products across all 16 categories", savedProducts.size());

            if (!savedProducts.isEmpty()) {
                List<Review> reviews = Arrays.asList(
                        new Review(savedProducts.get(0).getId(), 2L, "Pooja Sharma", 5, "Extremely soft organic cotton and looks adorable on my 3-month-old!"),
                        new Review(savedProducts.get(0).getId(), 1L, "Sneha Patel", 5, "Best baby romper so far. Snap buttons make diaper changes effortless."),
                        new Review(savedProducts.get(10).getId(), 2L, "Rohan Mehta", 5, "My 15-month-old plays with the musical activity cube every morning. Very sturdy!"),
                        new Review(savedProducts.get(15).getId(), 2L, "Ananya Verma", 5, "Zero leakage overnight and super gentle on baby skin. Great value pack.")
                );
                reviewRepository.saveAll(reviews);
            }
        }
    }

    private Product makeProduct(String name, String description, String price, String originalPrice, int discountPercent,
                                String category, String brand, String ageGroup, String imageUrl, int stockQuantity,
                                double rating, int reviewCount, boolean featured, boolean trending, boolean bestSeller, boolean newArrival) {
        Product p = new Product(
                name, description, new BigDecimal(price), new BigDecimal(originalPrice), discountPercent,
                category, brand, ageGroup, imageUrl, stockQuantity, rating, reviewCount, featured
        );
        p.setIsTrending(trending);
        p.setIsBestSeller(bestSeller);
        p.setIsNewArrival(newArrival);
        categoryRepository.findByName(category).ifPresent(p::setCategoryEntity);
        return p;
    }
}
