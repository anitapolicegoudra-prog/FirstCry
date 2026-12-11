package com.firstcry.product.service;

import com.firstcry.product.dto.CategoryDto;
import com.firstcry.product.dto.ProductDto;
import com.firstcry.product.dto.ReviewDto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface ProductService {
    List<ProductDto> searchAndFilter(String query, String category, String ageGroup, BigDecimal minPrice, BigDecimal maxPrice, String sort);
    ProductDto getProductById(Long id);
    List<ProductDto> getRelatedProducts(Long id);
    ProductDto addProduct(ProductDto productDto);
    ProductDto updateProduct(Long id, ProductDto productDto);
    ProductDto updateStock(Long id, Integer stockQuantity);
    void deleteProduct(Long id);
    List<ProductDto> getFeaturedProducts();
    List<ProductDto> getTrendingProducts();
    List<ProductDto> getBestSellers();
    List<ProductDto> getNewArrivals();
    List<ProductDto> getRecommendedProducts();
    List<CategoryDto> getAllCategories();
    CategoryDto createCategory(CategoryDto categoryDto);
    CategoryDto updateCategory(Long id, CategoryDto categoryDto);
    void deleteCategory(Long id);
    List<ReviewDto> getProductReviews(Long productId);
    List<ReviewDto> getRecentReviews();
    ReviewDto addReview(Long productId, ReviewDto reviewDto);
    Map<String, Object> getAdminStats();
}
