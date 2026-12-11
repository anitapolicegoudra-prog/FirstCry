package com.firstcry.cart.service.impl;

import com.firstcry.cart.dto.*;
import com.firstcry.cart.entity.Cart;
import com.firstcry.cart.entity.CartItem;
import com.firstcry.cart.repository.CartItemRepository;
import com.firstcry.cart.repository.CartRepository;
import com.firstcry.cart.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Override
    public CartDto getCartByUserId(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return toDto(cart);
    }

    @Override
    public CartDto addItemToCart(Long userId, AddToCartRequest request) {
        Cart cart = getOrCreateCart(userId);

        // Fetch validated product details from Product Service (port 8082) or use request data
        BigDecimal price = request.getProductPrice() != null ? request.getProductPrice() : new BigDecimal("499.00");
        String productName = request.getProductName() != null ? request.getProductName() : "FirstCry Item";
        String imageUrl = request.getImageUrl();

        try {
            Map<?, ?> productData = restTemplate.getForObject(
                    "http://localhost:8082/api/products/" + request.getProductId(),
                    Map.class
            );
            if (productData != null && productData.containsKey("data")) {
                Map<?, ?> data = (Map<?, ?>) productData.get("data");
                if (data.containsKey("price")) {
                    price = new BigDecimal(data.get("price").toString());
                }
                if (data.containsKey("name")) {
                    productName = data.get("name").toString();
                }
                if (data.containsKey("imageUrl")) {
                    imageUrl = data.get("imageUrl").toString();
                }
            }
        } catch (Exception e) {
            // Log fallback to provided payload
        }

        // Check if item already exists in cart
        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(item -> item.getProductId().equals(request.getProductId()))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            item.setProductPrice(price);
            item.setSubtotal(price.multiply(new BigDecimal(item.getQuantity())));
        } else {
            CartItem newItem = new CartItem(cart, request.getProductId(), productName, price, imageUrl, request.getQuantity());
            cart.getItems().add(newItem);
        }

        cart.recalculateTotals();
        Cart saved = cartRepository.save(cart);
        return toDto(saved);
    }

    @Override
    public CartDto updateItemQuantity(Long userId, Long itemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(userId);

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId) || i.getProductId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (request.getQuantity() <= 0) {
            cart.getItems().remove(item);
        } else {
            item.updateQuantity(request.getQuantity());
        }

        cart.recalculateTotals();
        Cart saved = cartRepository.save(cart);
        return toDto(saved);
    }

    @Override
    public CartDto removeItemFromCart(Long userId, Long itemId) {
        Cart cart = getOrCreateCart(userId);

        cart.getItems().removeIf(i -> i.getId().equals(itemId) || i.getProductId().equals(itemId));

        cart.recalculateTotals();
        Cart saved = cartRepository.save(cart);
        return toDto(saved);
    }

    @Override
    public void clearCart(Long userId) {
        Optional<Cart> optionalCart = cartRepository.findByUserId(userId);
        if (optionalCart.isPresent()) {
            Cart cart = optionalCart.get();
            cart.getItems().clear();
            cart.recalculateTotals();
            cartRepository.save(cart);
        }
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart newCart = new Cart(userId);
                    return cartRepository.save(newCart);
                });
    }

    private CartDto toDto(Cart cart) {
        CartDto dto = new CartDto();
        dto.setId(cart.getId());
        dto.setUserId(cart.getUserId());
        dto.setSubtotal(cart.getSubtotal());
        dto.setDiscount(cart.getDiscount());
        dto.setDeliveryCharge(cart.getDeliveryCharge());
        dto.setFinalAmount(cart.getFinalAmount());

        int totalCount = 0;
        if (cart.getItems() != null) {
            dto.setItems(cart.getItems().stream().map(i ->
                    new CartItemDto(i.getId(), i.getProductId(), i.getProductName(), i.getProductPrice(), i.getImageUrl(), i.getQuantity(), i.getSubtotal())
            ).collect(Collectors.toList()));
            totalCount = cart.getItems().stream().mapToInt(CartItem::getQuantity).sum();
        }
        dto.setTotalItems(totalCount);
        return dto;
    }
}
