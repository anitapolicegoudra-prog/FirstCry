package com.firstcry.payment.controller;

import com.firstcry.payment.dto.*;
import com.firstcry.payment.entity.Transaction;
import com.firstcry.payment.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<ApiResponse<RazorpayOrderResponse>> createRazorpayOrder(@Valid @RequestBody CreateOrderRequest request) {
        RazorpayOrderResponse response = paymentService.createOrder(request);
        return new ResponseEntity<>(ApiResponse.success("Razorpay order initiated successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<ApiResponse<OrderDto>> verifyPayment(@Valid @RequestBody PaymentVerificationRequest request) {
        OrderDto verifiedOrder = paymentService.verifyPayment(request);
        return ResponseEntity.ok(ApiResponse.success("Payment verified and order confirmed!", verifiedOrder));
    }

    @PostMapping("/phonepe/initiate")
    public ResponseEntity<ApiResponse<PhonePeInitResponse>> initiatePhonePe(@Valid @RequestBody CreateOrderRequest request) {
        PhonePeInitResponse response = paymentService.initiatePhonePePayment(request);
        return new ResponseEntity<>(ApiResponse.success(response.getMessage(), response), HttpStatus.CREATED);
    }

    @GetMapping("/phonepe/status/{merchantOrderId}")
    public ResponseEntity<ApiResponse<OrderDto>> checkPhonePeStatus(@PathVariable String merchantOrderId) {
        OrderDto order = paymentService.verifyPhonePePaymentStatus(merchantOrderId);
        return ResponseEntity.ok(ApiResponse.success("PhonePe payment status verified", order));
    }

    @PostMapping("/cod/place-order")
    public ResponseEntity<ApiResponse<OrderDto>> placeCodOrder(@Valid @RequestBody CreateOrderRequest request) {
        OrderDto order = paymentService.placeCodOrder(request);
        return new ResponseEntity<>(ApiResponse.success("Cash on Delivery order placed successfully!", order), HttpStatus.CREATED);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<List<Transaction>>> getAllTransactions() {
        return ResponseEntity.ok(ApiResponse.success("All payment transactions fetched", paymentService.getAllTransactions()));
    }
}
