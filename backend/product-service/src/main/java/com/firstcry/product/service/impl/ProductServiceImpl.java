package com.firstcry.product.service.impl;

import com.firstcry.product.dto.CategoryDto;
import com.firstcry.product.dto.ProductDto;
import com.firstcry.product.dto.ReviewDto;
import com.firstcry.product.entity.Category;
import com.firstcry.product.entity.Product;
import com.firstcry.product.entity.Review;
import com.firstcry.product.repository.CategoryRepository;
import com.firstcry.product.repository.ProductRepository;
import com.firstcry.product.repository.ReviewRepository;
import com.firstcry.product.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> searchAndFilter(String query, String category, String ageGroup, BigDecimal minPrice, BigDecimal maxPrice, String sort) {
        String trimmedQuery = (query != null && !query.trim().isEmpty()) ? query.trim() : null;
        String trimmedCategory = (category != null && !category.trim().isEmpty() && !category.equalsIgnoreCase("All")) ? category.trim() : null;
        String trimmedAge = (ageGroup != null && !ageGroup.trim().isEmpty() && !ageGroup.equalsIgnoreCase("All")) ? ageGroup.trim() : null;

        List<Product> products = productRepository.searchAndFilter(trimmedQuery, trimmedCategory, trimmedAge, minPrice, maxPrice);

        if (sort != null && !sort.isBlank()) {
            switch (sort.toLowerCase()) {
                case "price_asc":
                    products.sort(Comparator.comparing(Product::getPrice));
                    break;
                case "price_desc":
                    products.sort(Comparator.comparing(Product::getPrice).reversed());
                    break;
                case "rating":
                    products.sort(Comparator.comparing(Product::getRating).reversed());
                    break;
                case "popularity":
                    products.sort(Comparator.comparing(Product::getReviewCount, Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
                case "discount":
                    products.sort(Comparator.comparing(Product::getDiscountPercent, Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
                case "newest":
                    products.sort(Comparator.comparing(Product::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
                default:
                    products.sort((a, b) -> Boolean.compare(Boolean.TRUE.equals(b.getIsFeatured()), Boolean.TRUE.equals(a.getIsFeatured())));
                    break;
            }
        }

        return products.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));
        return toDto(product);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> getRelatedProducts(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));
        List<Product> related = productRepository.findTop6ByCategoryIgnoreCaseAndIdNot(product.getCategory(), id);
        if (related.isEmpty()) {
            related = productRepository.findByIsFeaturedTrue().stream()
                    .filter(p -> !p.getId().equals(id))
                    .limit(4)
                    .collect(Collectors.toList());
        }
        return related.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public ProductDto addProduct(ProductDto productDto) {
        BigDecimal originalPrice = productDto.getOriginalPrice() != null ? productDto.getOriginalPrice() : productDto.getPrice();
        int discountPercent = calculateDiscountPercent(productDto.getPrice(), originalPrice, productDto.getDiscountPercent());

        Product product = new Product(
                productDto.getName().trim(),
                productDto.getDescription(),
                productDto.getPrice(),
                originalPrice,
                discountPercent,
                productDto.getCategory().trim(),
                productDto.getBrand() != null && !productDto.getBrand().isBlank() ? productDto.getBrand().trim() : "FirstCry Select",
                productDto.getAgeGroup() != null && !productDto.getAgeGroup().isBlank() ? productDto.getAgeGroup().trim() : "All Ages",
                productDto.getImageUrl(),
                productDto.getStockQuantity() != null ? productDto.getStockQuantity() : 50,
                productDto.getRating() != null ? productDto.getRating() : 4.8,
                0,
                Boolean.TRUE.equals(productDto.getIsFeatured())
        );
        product.setIsTrending(Boolean.TRUE.equals(productDto.getIsTrending()));
        product.setIsBestSeller(Boolean.TRUE.equals(productDto.getIsBestSeller()));
        product.setIsNewArrival(Boolean.TRUE.equals(productDto.getIsNewArrival()));
        categoryRepository.findByName(product.getCategory()).ifPresent(product::setCategoryEntity);

        return toDto(productRepository.save(product));
    }

    @Override
    public ProductDto updateProduct(Long id, ProductDto productDto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));

        BigDecimal originalPrice = productDto.getOriginalPrice() != null ? productDto.getOriginalPrice() : product.getOriginalPrice();
        int discountPercent = calculateDiscountPercent(productDto.getPrice(), originalPrice, productDto.getDiscountPercent());

        product.setName(productDto.getName().trim());
        product.setDescription(productDto.getDescription());
        product.setPrice(productDto.getPrice());
        product.setOriginalPrice(originalPrice);
        product.setDiscountPercent(discountPercent);
        product.setCategory(productDto.getCategory().trim());
        product.setBrand(productDto.getBrand());
        product.setAgeGroup(productDto.getAgeGroup());
        if (productDto.getImageUrl() != null && !productDto.getImageUrl().isEmpty()) {
            product.setImageUrl(productDto.getImageUrl());
        }
        if (productDto.getStockQuantity() != null) {
            product.setStockQuantity(Math.max(0, productDto.getStockQuantity()));
        }
        if (productDto.getIsFeatured() != null) product.setIsFeatured(productDto.getIsFeatured());
        if (productDto.getIsTrending() != null) product.setIsTrending(productDto.getIsTrending());
        if (productDto.getIsBestSeller() != null) product.setIsBestSeller(productDto.getIsBestSeller());
        if (productDto.getIsNewArrival() != null) product.setIsNewArrival(productDto.getIsNewArrival());
        categoryRepository.findByName(product.getCategory()).ifPresent(product::setCategoryEntity);

        return toDto(productRepository.save(product));
    }

    @Override
    public ProductDto updateStock(Long id, Integer stockQuantity) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + id));
        if (stockQuantity == null || stockQuantity < 0) {
            throw new IllegalArgumentException("Stock quantity must be 0 or greater.");
        }
        product.setStockQuantity(stockQuantity);
        return toDto(productRepository.save(product));
    }

    @Override
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new RuntimeException("Product not found with ID: " + id);
        }
        productRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> getFeaturedProducts() {
        return productRepository.findByIsFeaturedTrue().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> getTrendingProducts() {
        List<Product> list = productRepository.findByIsTrendingTrue();
        if (list.isEmpty()) list = productRepository.findByIsFeaturedTrue();
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> getBestSellers() {
        List<Product> list = productRepository.findByIsBestSellerTrue();
        if (list.isEmpty()) list = productRepository.findByIsFeaturedTrue();
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> getNewArrivals() {
        List<Product> list = productRepository.findByIsNewArrivalTrue();
        if (list.isEmpty()) list = productRepository.findAll();
        return list.stream().limit(8).map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDto> getRecommendedProducts() {
        return productRepository.findAll().stream()
                .sorted(Comparator.comparing(Product::getRating).reversed())
                .limit(8)
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getImageUrl()))
                .collect(Collectors.toList());
    }

    @Override
    public CategoryDto createCategory(CategoryDto dto) {
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new IllegalArgumentException("Category name is required.");
        }
        if (categoryRepository.findByName(dto.getName().trim()).isPresent()) {
            throw new RuntimeException("Category already exists: " + dto.getName());
        }
        String slug = (dto.getSlug() != null && !dto.getSlug().isBlank())
                ? dto.getSlug().trim().toLowerCase()
                : dto.getName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-");
        Category saved = categoryRepository.save(new Category(dto.getName().trim(), slug, dto.getDescription(), dto.getImageUrl()));
        return new CategoryDto(saved.getId(), saved.getName(), saved.getSlug(), saved.getDescription(), saved.getImageUrl());
    }

    @Override
    public CategoryDto updateCategory(Long id, CategoryDto dto) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with ID: " + id));
        if (dto.getName() != null && !dto.getName().isBlank()) cat.setName(dto.getName().trim());
        if (dto.getSlug() != null && !dto.getSlug().isBlank()) cat.setSlug(dto.getSlug().trim().toLowerCase());
        if (dto.getDescription() != null) cat.setDescription(dto.getDescription());
        if (dto.getImageUrl() != null) cat.setImageUrl(dto.getImageUrl());
        Category saved = categoryRepository.save(cat);
        return new CategoryDto(saved.getId(), saved.getName(), saved.getSlug(), saved.getDescription(), saved.getImageUrl());
    }

    @Override
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new RuntimeException("Category not found with ID: " + id);
        }
        categoryRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(this::toReviewDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getRecentReviews() {
        return reviewRepository.findTop6ByOrderByCreatedAtDesc().stream()
                .map(this::toReviewDto)
                .collect(Collectors.toList());
    }

    @Override
    public ReviewDto addReview(Long productId, ReviewDto reviewDto) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + productId));

        Review review = new Review(
                productId,
                reviewDto.getUserId(),
                reviewDto.getUserName(),
                reviewDto.getRating(),
                reviewDto.getComment()
        );
        Review saved = reviewRepository.save(review);

        List<Review> allReviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        double avg = allReviews.stream().mapToInt(Review::getRating).average().orElse(5.0);
        product.setRating(Math.round(avg * 10.0) / 10.0);
        product.setReviewCount(allReviews.size());
        productRepository.save(product);

        return toReviewDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalProducts = productRepository.count();
        long totalCategories = categoryRepository.count();
        long lowStockCount = productRepository.findAll().stream()
                .filter(p -> p.getStockQuantity() <= 10)
                .count();
        stats.put("totalProducts", totalProducts);
        stats.put("totalCategories", totalCategories);
        stats.put("lowStockCount", lowStockCount);
        return stats;
    }

    private int calculateDiscountPercent(BigDecimal price, BigDecimal originalPrice, Integer provided) {
        if (provided != null && provided > 0) return provided;
        if (originalPrice != null && price != null && originalPrice.compareTo(price) > 0) {
            return originalPrice.subtract(price)
                    .multiply(new BigDecimal("100"))
                    .divide(originalPrice, 0, RoundingMode.HALF_UP)
                    .intValue();
        }
        return 0;
    }

    private ReviewDto toReviewDto(Review r) {
        ReviewDto dto = new ReviewDto();
        dto.setId(r.getId());
        dto.setProductId(r.getProductId());
        dto.setUserId(r.getUserId());
        dto.setUserName(r.getUserName());
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }

    private ProductDto toDto(Product p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setDescription(p.getDescription());
        dto.setPrice(p.getPrice());
        dto.setOriginalPrice(p.getOriginalPrice());
        dto.setDiscountPrice(p.getPrice());
        dto.setDiscountPercent(p.getDiscountPercent());
        dto.setCategory(p.getCategory());
        dto.setBrand(p.getBrand());
        dto.setAgeGroup(p.getAgeGroup());
        dto.setImageUrl(p.getImageUrl());
        List<String> imgs = new ArrayList<>();
        if (p.getImageUrl() != null && !p.getImageUrl().isBlank()) imgs.add(p.getImageUrl());
        if (p.getGalleryImages() != null && !p.getGalleryImages().isBlank()) {
            for (String s : p.getGalleryImages().split(",")) {
                if (!s.trim().isEmpty()) imgs.add(s.trim());
            }
        }
        dto.setImages(imgs);
        dto.setStockQuantity(p.getStockQuantity());
        dto.setRating(p.getRating());
        dto.setReviewCount(p.getReviewCount());
        dto.setIsFeatured(p.getIsFeatured());
        dto.setIsTrending(p.getIsTrending());
        dto.setIsBestSeller(p.getIsBestSeller());
        dto.setIsNewArrival(p.getIsNewArrival());
        dto.setAvailability(p.getAvailability());
        dto.setCreatedAt(p.getCreatedAt());
        return dto;
    }
}
