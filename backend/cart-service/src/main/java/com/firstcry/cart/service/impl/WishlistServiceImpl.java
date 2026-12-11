package com.firstcry.cart.service.impl;

import com.firstcry.cart.dto.AddToCartRequest;
import com.firstcry.cart.dto.CartDto;
import com.firstcry.cart.dto.WishlistItemDto;
import com.firstcry.cart.entity.WishlistItem;
import com.firstcry.cart.repository.WishlistRepository;
import com.firstcry.cart.service.CartService;
import com.firstcry.cart.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class WishlistServiceImpl implements WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private CartService cartService;

    @Autowired
    private RestTemplate restTemplate;

    @Override
    @Transactional(readOnly = true)
    public List<WishlistItemDto> getWishlist(Long userId) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toEnrichedDto)
                .collect(Collectors.toList());
    }

    @Override
    public WishlistItemDto addToWishlist(Long userId, WishlistItemDto request) {
        if (request.getProductId() == null) {
            throw new IllegalArgumentException("Product ID is required");
        }

        Optional<WishlistItem> existing = wishlistRepository.findByUserIdAndProductId(userId, request.getProductId());
        if (existing.isPresent()) {
            return toEnrichedDto(existing.get());
        }

        String name = request.getProductName() != null ? request.getProductName() : "FirstCry Item";
        BigDecimal price = request.getProductPrice() != null ? request.getProductPrice() : new BigDecimal("499.00");
        String imageUrl = request.getImageUrl();
        String category = request.getCategory();
        String brand = request.getBrand();

        try {
            Map<?, ?> productData = restTemplate.getForObject(
                    "http://localhost:8082/api/products/" + request.getProductId(), Map.class);
            if (productData != null && productData.get("data") instanceof Map<?, ?> data) {
                if (data.get("name") != null) name = data.get("name").toString();
                if (data.get("price") != null) price = new BigDecimal(data.get("price").toString());
                if (data.get("imageUrl") != null) imageUrl = data.get("imageUrl").toString();
                if (data.get("category") != null) category = data.get("category").toString();
                if (data.get("brand") != null) brand = data.get("brand").toString();
            }
        } catch (Exception ignored) {}

        WishlistItem saved = wishlistRepository.save(
                new WishlistItem(userId, request.getProductId(), name, price, imageUrl, category, brand));
        return toEnrichedDto(saved);
    }

    @Override
    public void removeFromWishlist(Long userId, Long productId) {
        wishlistRepository.deleteByUserIdAndProductId(userId, productId);
    }

    @Override
    public CartDto moveToCart(Long userId, Long productId) {
        WishlistItem item = wishlistRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new RuntimeException("Wishlist item not found"));

        AddToCartRequest cartRequest = new AddToCartRequest();
        cartRequest.setProductId(item.getProductId());
        cartRequest.setProductName(item.getProductName());
        cartRequest.setProductPrice(item.getProductPrice());
        cartRequest.setImageUrl(item.getImageUrl());
        cartRequest.setQuantity(1);

        CartDto updatedCart = cartService.addItemToCart(userId, cartRequest);
        wishlistRepository.delete(item);
        return updatedCart;
    }

    private WishlistItemDto toEnrichedDto(WishlistItem item) {
        WishlistItemDto dto = new WishlistItemDto();
        dto.setId(item.getId());
        dto.setUserId(item.getUserId());
        dto.setProductId(item.getProductId());
        dto.setProductName(item.getProductName());
        dto.setProductPrice(item.getProductPrice());
        dto.setImageUrl(item.getImageUrl());
        dto.setCategory(item.getCategory());
        dto.setBrand(item.getBrand());
        dto.setCreatedAt(item.getCreatedAt());
        dto.setStockQuantity(50);
        dto.setAvailability("IN_STOCK");

        try {
            Map<?, ?> productData = restTemplate.getForObject(
                    "http://localhost:8082/api/products/" + item.getProductId(), Map.class);
            if (productData != null && productData.get("data") instanceof Map<?, ?> data) {
                if (data.get("price") != null) dto.setProductPrice(new BigDecimal(data.get("price").toString()));
                if (data.get("stockQuantity") != null) {
                    int stock = Integer.parseInt(data.get("stockQuantity").toString());
                    dto.setStockQuantity(stock);
                    dto.setAvailability(stock <= 0 ? "OUT_OF_STOCK" : (stock <= 10 ? "LOW_STOCK" : "IN_STOCK"));
                }
            }
        } catch (Exception ignored) {}

        return dto;
    }
}
