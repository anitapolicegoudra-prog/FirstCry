package com.firstcry.cart.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "carts")
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long userId;

    @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CartItem> items = new ArrayList<>();

    private BigDecimal subtotal = BigDecimal.ZERO;
    private BigDecimal discount = BigDecimal.ZERO;
    private BigDecimal deliveryCharge = BigDecimal.ZERO;
    private BigDecimal finalAmount = BigDecimal.ZERO;

    private LocalDateTime updatedAt = LocalDateTime.now();

    public Cart() {}

    public Cart(Long userId) {
        this.userId = userId;
        this.updatedAt = LocalDateTime.now();
    }

    public void recalculateTotals() {
        BigDecimal calculatedSubtotal = BigDecimal.ZERO;
        for (CartItem item : items) {
            calculatedSubtotal = calculatedSubtotal.add(item.getSubtotal());
        }
        this.subtotal = calculatedSubtotal;

        // Apply FirstCry Special Discount: 10% discount if subtotal >= 1000
        if (this.subtotal.compareTo(new BigDecimal("1000")) >= 0) {
            this.discount = this.subtotal.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        } else {
            this.discount = BigDecimal.ZERO;
        }

        // Delivery Charge: Free over 499, else 50 (if cart is empty, 0)
        if (this.items.isEmpty()) {
            this.deliveryCharge = BigDecimal.ZERO;
            this.finalAmount = BigDecimal.ZERO;
        } else if (this.subtotal.compareTo(new BigDecimal("499")) >= 0) {
            this.deliveryCharge = BigDecimal.ZERO;
            this.finalAmount = this.subtotal.subtract(this.discount);
        } else {
            this.deliveryCharge = new BigDecimal("50.00");
            this.finalAmount = this.subtotal.subtract(this.discount).add(this.deliveryCharge);
        }

        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public List<CartItem> getItems() { return items; }
    public void setItems(List<CartItem> items) { this.items = items; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public BigDecimal getDeliveryCharge() { return deliveryCharge; }
    public void setDeliveryCharge(BigDecimal deliveryCharge) { this.deliveryCharge = deliveryCharge; }

    public BigDecimal getFinalAmount() { return finalAmount; }
    public void setFinalAmount(BigDecimal finalAmount) { this.finalAmount = finalAmount; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
