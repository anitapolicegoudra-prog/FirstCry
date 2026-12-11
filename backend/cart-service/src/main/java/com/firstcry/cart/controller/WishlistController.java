package com.firstcry.cart.controller;

import com.firstcry.cart.dto.ApiResponse;
import com.firstcry.cart.dto.CartDto;
import com.firstcry.cart.dto.WishlistItemDto;
import com.firstcry.cart.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "*", maxAge = 3600)
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<List<WishlistItemDto>>> getWishlist(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Wishlist fetched", wishlistService.getWishlist(userId)));
    }

    @PostMapping("/{userId}/items")
    public ResponseEntity<ApiResponse<WishlistItemDto>> addToWishlist(@PathVariable Long userId,
                                                                      @RequestBody WishlistItemDto request) {
        return ResponseEntity.ok(ApiResponse.success("Added to wishlist", wishlistService.addToWishlist(userId, request)));
    }

    @DeleteMapping("/{userId}/items/{productId}")
    public ResponseEntity<ApiResponse<String>> removeFromWishlist(@PathVariable Long userId,
                                                                  @PathVariable Long productId) {
        wishlistService.removeFromWishlist(userId, productId);
        return ResponseEntity.ok(ApiResponse.success("Removed from wishlist", "Removed product " + productId));
    }

    @PostMapping("/{userId}/items/{productId}/move-to-cart")
    public ResponseEntity<ApiResponse<CartDto>> moveToCart(@PathVariable Long userId,
                                                           @PathVariable Long productId) {
        CartDto cart = wishlistService.moveToCart(userId, productId);
        return ResponseEntity.ok(ApiResponse.success("Moved item to cart", cart));
    }
}
