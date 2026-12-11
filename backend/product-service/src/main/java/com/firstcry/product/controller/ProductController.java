package com.firstcry.product.controller;

import com.firstcry.product.dto.ApiResponse;
import com.firstcry.product.dto.ProductDto;
import com.firstcry.product.dto.ReviewDto;
import com.firstcry.product.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductDto>>> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String ageGroup,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String sort) {
        List<ProductDto> products = productService.searchAndFilter(search, category, ageGroup, minPrice, maxPrice, sort);
        return ResponseEntity.ok(ApiResponse.success("Products fetched successfully", products));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Product fetched successfully", productService.getProductById(id)));
    }

    @GetMapping("/{id}/related")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getRelatedProducts(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Related products fetched", productService.getRelatedProducts(id)));
    }

    @GetMapping("/featured")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getFeaturedProducts() {
        return ResponseEntity.ok(ApiResponse.success("Featured products fetched", productService.getFeaturedProducts()));
    }

    @GetMapping("/trending")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getTrendingProducts() {
        return ResponseEntity.ok(ApiResponse.success("Trending products fetched", productService.getTrendingProducts()));
    }

    @GetMapping("/bestsellers")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getBestSellers() {
        return ResponseEntity.ok(ApiResponse.success("Best sellers fetched", productService.getBestSellers()));
    }

    @GetMapping("/new-arrivals")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getNewArrivals() {
        return ResponseEntity.ok(ApiResponse.success("New arrivals fetched", productService.getNewArrivals()));
    }

    @GetMapping("/recommended")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getRecommendedProducts() {
        return ResponseEntity.ok(ApiResponse.success("Recommended products fetched", productService.getRecommendedProducts()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductDto>> addProduct(@Valid @RequestBody ProductDto productDto) {
        ProductDto created = productService.addProduct(productDto);
        return new ResponseEntity<>(ApiResponse.success("Product created successfully", created), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductDto productDto) {
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", productService.updateProduct(id, productDto)));
    }

    @PatchMapping("/{id}/stock")
    public ResponseEntity<ApiResponse<ProductDto>> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer stockQuantity = body.get("stockQuantity");
        return ResponseEntity.ok(ApiResponse.success("Inventory updated", productService.updateStock(id, stockQuantity)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", "Deleted ID: " + id));
    }

    @GetMapping("/reviews/recent")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getRecentReviews() {
        return ResponseEntity.ok(ApiResponse.success("Recent customer reviews fetched", productService.getRecentReviews()));
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getReviews(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Reviews fetched", productService.getProductReviews(id)));
    }

    @PostMapping("/{id}/reviews")
    public ResponseEntity<ApiResponse<ReviewDto>> addReview(@PathVariable Long id, @Valid @RequestBody ReviewDto reviewDto) {
        ReviewDto saved = productService.addReview(id, reviewDto);
        return new ResponseEntity<>(ApiResponse.success("Review added successfully", saved), HttpStatus.CREATED);
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminStats() {
        return ResponseEntity.ok(ApiResponse.success("Product admin stats fetched", productService.getAdminStats()));
    }
}
