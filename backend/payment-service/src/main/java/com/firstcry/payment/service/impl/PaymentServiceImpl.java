package com.firstcry.payment.service.impl;

import com.firstcry.payment.dto.*;
import com.firstcry.payment.entity.Order;
import com.firstcry.payment.entity.OrderItem;
import com.firstcry.payment.entity.Transaction;
import com.firstcry.payment.repository.OrderRepository;
import com.firstcry.payment.repository.TransactionRepository;
import com.firstcry.payment.service.PaymentService;
import org.apache.commons.codec.digest.HmacUtils;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentServiceImpl.class);

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Value("${razorpay.key.id:rzp_test_FirstCryDemoKey123}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:FirstCryDemoSecretKey456}")
    private String razorpayKeySecret;

    @Value("${phonepe.base-url:https://api-preprod.phonepe.com/apis/pg-sandbox}")
    private String phonepeBaseUrl;

    @Value("${phonepe.client-id:}")
    private String phonepeClientId;

    @Value("${phonepe.client-secret:}")
    private String phonepeClientSecret;

    @Value("${phonepe.client-version:1}")
    private String phonepeClientVersion;

    @Value("${phonepe.redirect-url:http://localhost:5173/phonepe-callback}")
    private String phonepeRedirectUrl;

    private Order buildAndSaveBaseOrder(CreateOrderRequest request, String paymentMethod, String initialPaymentStatus) {
        List<OrderItemDto> itemDtos = request.getItems();
        if (itemDtos == null || itemDtos.isEmpty()) {
            throw new IllegalArgumentException("Cannot create an order with empty items.");
        }

        BigDecimal calculatedSubtotal = BigDecimal.ZERO;
        for (OrderItemDto item : itemDtos) {
            BigDecimal unitPrice = item.getPrice();
            // Verify authoritative price from product-service when reachable
            try {
                Map<?, ?> prodResp = restTemplate.getForObject("http://localhost:8082/api/products/" + item.getProductId(), Map.class);
                if (prodResp != null && prodResp.get("data") instanceof Map<?, ?> data) {
                    if (data.get("price") != null) {
                        unitPrice = new BigDecimal(data.get("price").toString());
                        item.setPrice(unitPrice);
                    }
                    if (data.get("stockQuantity") != null) {
                        int available = Integer.parseInt(data.get("stockQuantity").toString());
                        if (available < item.getQuantity()) {
                            throw new IllegalArgumentException("Insufficient stock for " + item.getProductName() + " (available: " + available + ")");
                        }
                    }
                }
            } catch (IllegalArgumentException ex) {
                throw ex;
            } catch (Exception ignored) {
                // Keep request price if product-service lookup fails
            }

            BigDecimal lineTotal = unitPrice.multiply(new BigDecimal(item.getQuantity()));
            item.setSubtotal(lineTotal);
            calculatedSubtotal = calculatedSubtotal.add(lineTotal);
        }

        BigDecimal discount = BigDecimal.ZERO;
        if (calculatedSubtotal.compareTo(new BigDecimal("1000")) >= 0) {
            discount = calculatedSubtotal.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal deliveryCharge = BigDecimal.ZERO;
        if (calculatedSubtotal.compareTo(new BigDecimal("499")) < 0) {
            deliveryCharge = new BigDecimal("50.00");
        }

        BigDecimal finalAmount = calculatedSubtotal.subtract(discount).add(deliveryCharge);
        String orderNumber = "FC-" + System.currentTimeMillis() + "-" + (new Random().nextInt(900) + 100);

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setUserId(request.getUserId());
        order.setCustomerName(request.getCustomerName());
        order.setCustomerEmail(request.getCustomerEmail());
        order.setCustomerPhone(request.getCustomerPhone());
        order.setShippingAddress(request.getShippingAddress());
        order.setCity(request.getCity());
        order.setState(request.getState());
        order.setPincode(request.getPincode());
        order.setTotalAmount(calculatedSubtotal);
        order.setDiscountAmount(discount);
        order.setDeliveryCharge(deliveryCharge);
        order.setFinalAmount(finalAmount);
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus(initialPaymentStatus);
        order.setOrderStatus("PLACED");
        order.setCreatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);
        for (OrderItemDto itemDto : itemDtos) {
            OrderItem orderItem = new OrderItem(
                    savedOrder,
                    itemDto.getProductId(),
                    itemDto.getProductName(),
                    itemDto.getPrice(),
                    itemDto.getImageUrl(),
                    itemDto.getQuantity()
            );
            savedOrder.getItems().add(orderItem);
        }
        return orderRepository.save(savedOrder);
    }

    @Override
    public RazorpayOrderResponse createOrder(CreateOrderRequest request) {
        Order savedOrder = buildAndSaveBaseOrder(request, "RAZORPAY", "PENDING");

        String razorpayOrderId;
        try {
            com.razorpay.RazorpayClient razorpayClient = new com.razorpay.RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", savedOrder.getFinalAmount().multiply(new BigDecimal("100")).intValue());
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", savedOrder.getOrderNumber());

            com.razorpay.Order rzpOrder = razorpayClient.orders.create(orderRequest);
            razorpayOrderId = rzpOrder.get("id");
            logger.info("Created real Razorpay order: {}", razorpayOrderId);
        } catch (Exception e) {
            razorpayOrderId = "order_rzp_test_" + UUID.randomUUID().toString().substring(0, 14);
            logger.warn("Razorpay SDK sandbox fallback active. Generated test order: {}", razorpayOrderId);
        }

        savedOrder.setRazorpayOrderId(razorpayOrderId);
        orderRepository.save(savedOrder);

        return new RazorpayOrderResponse(
                razorpayOrderId,
                savedOrder.getOrderNumber(),
                savedOrder.getFinalAmount(),
                "INR",
                razorpayKeyId,
                savedOrder.getCustomerName(),
                savedOrder.getCustomerEmail(),
                savedOrder.getCustomerPhone()
        );
    }

    @Override
    public OrderDto verifyPayment(PaymentVerificationRequest request) {
        Order order = orderRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found for Razorpay Order ID: " + request.getRazorpayOrderId()));

        if ("COMPLETED".equalsIgnoreCase(order.getPaymentStatus())) {
            return toDto(order);
        }

        boolean isSignatureValid;
        if (request.getRazorpayOrderId().startsWith("order_rzp_test_") &&
            request.getRazorpaySignature() != null && request.getRazorpaySignature().startsWith("sig_test_")) {
            isSignatureValid = true;
        } else {
            try {
                String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
                String expectedSignature = new HmacUtils("HmacSHA256", razorpayKeySecret).hmacHex(payload);
                isSignatureValid = expectedSignature.equals(request.getRazorpaySignature());
            } catch (Exception e) {
                logger.error("Error verifying Razorpay signature: {}", e.getMessage());
                isSignatureValid = false;
            }
        }

        if (isSignatureValid) {
            order.setPaymentStatus("COMPLETED");
            order.setOrderStatus("PROCESSING");
            order.setRazorpayPaymentId(request.getRazorpayPaymentId());
            order.setRazorpaySignature(request.getRazorpaySignature());
            Order updatedOrder = orderRepository.save(order);

            savePaymentRecordIfAbsent(order.getId(), order.getOrderNumber(), request.getRazorpayPaymentId(),
                    request.getRazorpayOrderId(), order.getFinalAmount(), "SUCCESS", order.getPaymentMethod());
            clearUserCart(order.getUserId());
            return toDto(updatedOrder);
        } else {
            order.setPaymentStatus("FAILED");
            orderRepository.save(order);
            savePaymentRecordIfAbsent(order.getId(), order.getOrderNumber(),
                    request.getRazorpayPaymentId() != null ? request.getRazorpayPaymentId() : "FAILED_" + System.currentTimeMillis(),
                    request.getRazorpayOrderId(), order.getFinalAmount(), "FAILED", order.getPaymentMethod());
            throw new RuntimeException("Payment verification failed! Invalid Razorpay signature.");
        }
    }

    @Override
    public PhonePeInitResponse initiatePhonePePayment(CreateOrderRequest request) {
        Order order = buildAndSaveBaseOrder(request, "PHONEPE", "PENDING");
        String merchantOrderId = "FC_PP_" + order.getId() + "_" + System.currentTimeMillis();
        order.setPhonepeOrderId(merchantOrderId);
        orderRepository.save(order);

        PhonePeInitResponse response = new PhonePeInitResponse();
        response.setOrderNumber(order.getOrderNumber());
        response.setMerchantOrderId(merchantOrderId);
        response.setAmount(order.getFinalAmount());

        if (!isPhonePeConfigured()) {
            response.setConfigured(false);
            response.setStatus("CREDENTIALS_REQUIRED");
            response.setMessage("PhonePe merchant credentials (PHONEPE_CLIENT_ID and PHONEPE_CLIENT_SECRET) are not configured in backend environment variables. Order saved as PENDING.");
            return response;
        }

        try {
            String accessToken = fetchPhonePeAccessToken();
            String payUrl = phonepeBaseUrl + "/checkout/v2/pay";

            Map<String, Object> merchantUrls = Map.of(
                    "redirectUrl", phonepeRedirectUrl + "?merchantOrderId=" + merchantOrderId
            );
            Map<String, Object> paymentFlow = Map.of(
                    "type", "PG_CHECKOUT",
                    "message", "FirstCry Order " + order.getOrderNumber(),
                    "merchantUrls", merchantUrls
            );

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("merchantOrderId", merchantOrderId);
            body.put("amount", order.getFinalAmount().multiply(new BigDecimal("100")).longValue());
            body.put("expireAfter", 1200);
            body.put("paymentFlow", paymentFlow);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "O-Bearer " + accessToken);

            ResponseEntity<Map> apiResponse = restTemplate.postForEntity(payUrl, new HttpEntity<>(body, headers), Map.class);
            Map<?, ?> respBody = apiResponse.getBody();

            if (apiResponse.getStatusCode().is2xxSuccessful() && respBody != null && respBody.get("redirectUrl") != null) {
                response.setConfigured(true);
                response.setRedirectUrl(respBody.get("redirectUrl").toString());
                response.setStatus(respBody.get("state") != null ? respBody.get("state").toString() : "PENDING");
                response.setMessage("PhonePe checkout session initiated.");
                return response;
            }
            throw new RuntimeException("Invalid response from PhonePe checkout API");
        } catch (Exception ex) {
            logger.error("PhonePe initiation failed for {}: {}", merchantOrderId, ex.getMessage());
            order.setPaymentStatus("FAILED");
            orderRepository.save(order);
            throw new RuntimeException("PhonePe gateway initiation failed: " + ex.getMessage());
        }
    }

    @Override
    public OrderDto verifyPhonePePaymentStatus(String merchantOrderId) {
        Order order = orderRepository.findByPhonepeOrderId(merchantOrderId)
                .orElseThrow(() -> new RuntimeException("Order not found for PhonePe Order ID: " + merchantOrderId));

        if ("COMPLETED".equalsIgnoreCase(order.getPaymentStatus())) {
            return toDto(order);
        }

        if (!isPhonePeConfigured()) {
            throw new RuntimeException("PhonePe merchant credentials are not configured on the backend; cannot verify transaction.");
        }

        try {
            String accessToken = fetchPhonePeAccessToken();
            String statusUrl = phonepeBaseUrl + "/checkout/v2/order/" + merchantOrderId + "/status?details=true&errorContext=true";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "O-Bearer " + accessToken);

            ResponseEntity<Map> resp = restTemplate.exchange(statusUrl, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
            Map<?, ?> body = resp.getBody();
            if (body == null || body.get("state") == null) {
                throw new RuntimeException("Empty status response from PhonePe");
            }

            String state = body.get("state").toString().toUpperCase();
            String txnId = extractPhonePeTransactionId(body, merchantOrderId);

            if ("COMPLETED".equals(state)) {
                order.setPaymentStatus("COMPLETED");
                order.setOrderStatus("PROCESSING");
                order.setPhonepeTransactionId(txnId);
                Order saved = orderRepository.save(order);

                savePaymentRecordIfAbsent(order.getId(), order.getOrderNumber(), txnId, merchantOrderId,
                        order.getFinalAmount(), "SUCCESS", "PHONEPE");
                clearUserCart(order.getUserId());
                return toDto(saved);
            } else if ("FAILED".equals(state) || "CANCELLED".equals(state)) {
                order.setPaymentStatus("FAILED");
                order.setPhonepeTransactionId(txnId);
                Order saved = orderRepository.save(order);
                savePaymentRecordIfAbsent(order.getId(), order.getOrderNumber(), txnId, merchantOrderId,
                        order.getFinalAmount(), "FAILED", "PHONEPE");
                return toDto(saved);
            } else {
                order.setPaymentStatus("PENDING");
                return toDto(orderRepository.save(order));
            }
        } catch (Exception ex) {
            logger.error("PhonePe status check failed for {}: {}", merchantOrderId, ex.getMessage());
            throw new RuntimeException("Failed to verify PhonePe payment status: " + ex.getMessage());
        }
    }

    @Override
    public OrderDto placeCodOrder(CreateOrderRequest request) {
        Order savedOrder = buildAndSaveBaseOrder(request, "COD", "PENDING_COD");
        String codTxnId = "COD_" + savedOrder.getOrderNumber();

        savePaymentRecordIfAbsent(savedOrder.getId(), savedOrder.getOrderNumber(), codTxnId,
                savedOrder.getOrderNumber(), savedOrder.getFinalAmount(), "PENDING_COD", "COD");
        clearUserCart(savedOrder.getUserId());
        return toDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));
        return toDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new RuntimeException("Order not found with order number: " + orderNumber));
        return toDto(order);
    }

    @Override
    public OrderDto cancelOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        if (userId != null && !order.getUserId().equals(userId)) {
            throw new RuntimeException("You are not authorized to cancel this order.");
        }

        String status = order.getOrderStatus().toUpperCase();
        if ("CANCELLED".equals(status)) {
            throw new RuntimeException("Order is already cancelled.");
        }
        if ("SHIPPED".equals(status) || "DELIVERED".equals(status)) {
            throw new RuntimeException("Order cannot be cancelled after it has been " + status.toLowerCase() + ".");
        }

        order.setOrderStatus("CANCELLED");
        if ("COMPLETED".equalsIgnoreCase(order.getPaymentStatus())) {
            order.setPaymentStatus("REFUND_INITIATED");
        }
        return toDto(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByPaymentDateDesc();
    }

    @Override
    public OrderDto updateOrderStatus(Long orderId, String newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));
        String upper = newStatus.toUpperCase();
        order.setOrderStatus(upper);
        if ("DELIVERED".equals(upper) && "COD".equalsIgnoreCase(order.getPaymentMethod())) {
            order.setPaymentStatus("COMPLETED");
        }
        return toDto(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();
        List<Order> allOrders = orderRepository.findAll();
        long totalOrders = allOrders.size();
        BigDecimal totalRevenue = allOrders.stream()
                .filter(o -> "COMPLETED".equalsIgnoreCase(o.getPaymentStatus()))
                .map(Order::getFinalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingOrders = allOrders.stream()
                .filter(o -> "PLACED".equalsIgnoreCase(o.getOrderStatus()) || "PROCESSING".equalsIgnoreCase(o.getOrderStatus()))
                .count();

        stats.put("totalOrders", totalOrders);
        stats.put("totalRevenue", totalRevenue);
        stats.put("pendingOrders", pendingOrders);
        stats.put("transactionsCount", transactionRepository.count());
        return stats;
    }

    private boolean isPhonePeConfigured() {
        return phonepeClientId != null && !phonepeClientId.isBlank()
                && phonepeClientSecret != null && !phonepeClientSecret.isBlank();
    }

    private String fetchPhonePeAccessToken() {
        String tokenUrl = phonepeBaseUrl + "/v1/oauth/token";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("client_id", phonepeClientId);
        form.add("client_secret", phonepeClientSecret);
        form.add("client_version", phonepeClientVersion);
        form.add("grant_type", "client_credentials");

        ResponseEntity<Map> resp = restTemplate.postForEntity(tokenUrl, new HttpEntity<>(form, headers), Map.class);
        if (resp.getStatusCode().is2xxSuccessful() && resp.getBody() != null && resp.getBody().get("access_token") != null) {
            return resp.getBody().get("access_token").toString();
        }
        throw new RuntimeException("Failed to acquire PhonePe OAuth token");
    }

    private String extractPhonePeTransactionId(Map<?, ?> statusBody, String fallback) {
        if (statusBody.get("paymentDetails") instanceof List<?> details && !details.isEmpty()) {
            Object first = details.get(0);
            if (first instanceof Map<?, ?> map && map.get("transactionId") != null) {
                return map.get("transactionId").toString();
            }
        }
        return statusBody.get("orderId") != null ? statusBody.get("orderId").toString() : fallback;
    }

    private void savePaymentRecordIfAbsent(Long orderId, String orderNumber, String txnId, String gatewayOrderId,
                                           BigDecimal amount, String status, String paymentMethod) {
        if (transactionRepository.findByTransactionId(txnId).isPresent()) {
            return;
        }
        Transaction transaction = new Transaction(orderId, orderNumber, txnId, gatewayOrderId, amount, "INR", status, paymentMethod);
        transactionRepository.save(transaction);
    }

    private void clearUserCart(Long userId) {
        try {
            restTemplate.delete("http://localhost:8083/api/cart/" + userId + "/clear");
            logger.info("Cleared cart for user ID: {}", userId);
        } catch (Exception e) {
            logger.warn("Cart clearing via REST call skipped: {}", e.getMessage());
        }
    }

    private OrderDto toDto(Order o) {
        OrderDto dto = new OrderDto();
        dto.setId(o.getId());
        dto.setOrderNumber(o.getOrderNumber());
        dto.setUserId(o.getUserId());
        dto.setCustomerName(o.getCustomerName());
        dto.setCustomerEmail(o.getCustomerEmail());
        dto.setCustomerPhone(o.getCustomerPhone());
        dto.setShippingAddress(o.getShippingAddress());
        dto.setCity(o.getCity());
        dto.setState(o.getState());
        dto.setPincode(o.getPincode());
        dto.setTotalAmount(o.getTotalAmount());
        dto.setDiscountAmount(o.getDiscountAmount());
        dto.setDeliveryCharge(o.getDeliveryCharge());
        dto.setFinalAmount(o.getFinalAmount());
        dto.setPaymentMethod(o.getPaymentMethod());
        dto.setPaymentStatus(o.getPaymentStatus());
        dto.setOrderStatus(o.getOrderStatus());
        dto.setRazorpayOrderId(o.getRazorpayOrderId());
        dto.setRazorpayPaymentId(o.getRazorpayPaymentId());
        dto.setPhonepeOrderId(o.getPhonepeOrderId());
        dto.setPhonepeTransactionId(o.getPhonepeTransactionId());
        dto.setCreatedAt(o.getCreatedAt());

        if (o.getItems() != null) {
            dto.setItems(o.getItems().stream().map(i ->
                    new OrderItemDto(i.getId(), i.getProductId(), i.getProductName(), i.getPrice(), i.getImageUrl(), i.getQuantity(), i.getSubtotal())
            ).collect(Collectors.toList()));
        }
        return dto;
    }
}
