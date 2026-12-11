package com.firstcry.payment.service;

import com.firstcry.payment.dto.*;
import com.firstcry.payment.entity.Transaction;

import java.util.List;
import java.util.Map;

public interface PaymentService {
    RazorpayOrderResponse createOrder(CreateOrderRequest request);
    OrderDto verifyPayment(PaymentVerificationRequest request);
    PhonePeInitResponse initiatePhonePePayment(CreateOrderRequest request);
    OrderDto verifyPhonePePaymentStatus(String merchantOrderId);
    OrderDto placeCodOrder(CreateOrderRequest request);
    List<OrderDto> getOrdersByUserId(Long userId);
    OrderDto getOrderById(Long orderId);
    OrderDto getOrderByOrderNumber(String orderNumber);
    OrderDto cancelOrder(Long orderId, Long userId);
    List<OrderDto> getAllOrders();
    List<Transaction> getAllTransactions();
    OrderDto updateOrderStatus(Long orderId, String newStatus);
    Map<String, Object> getAdminStats();
}
