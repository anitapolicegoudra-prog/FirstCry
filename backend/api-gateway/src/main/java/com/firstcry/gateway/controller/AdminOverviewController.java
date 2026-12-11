package com.firstcry.gateway.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminOverviewController {

    @Autowired
    private RestTemplate restTemplate;

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getAdminOverview(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Administrator authentication required."));
        }

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", authHeader);
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        // Verify caller is ADMIN via auth-service
        try {
            ResponseEntity<Map> meResp = restTemplate.exchange(
                    "http://localhost:8081/api/auth/me", HttpMethod.GET, entity, Map.class);
            if (meResp.getBody() != null && meResp.getBody().get("data") instanceof Map<?, ?> user) {
                if (!"ROLE_ADMIN".equals(String.valueOf(user.get("role")))) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(Map.of("success", false, "message", "Forbidden: Administrator role required."));
                }
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid or expired token."));
        }

        Map<String, Object> overview = new HashMap<>();

        try {
            ResponseEntity<Map> authResponse = restTemplate.exchange(
                    "http://localhost:8081/api/auth/admin/stats", HttpMethod.GET, entity, Map.class);
            if (authResponse.getBody() != null && authResponse.getBody().containsKey("data")) {
                overview.put("userStats", authResponse.getBody().get("data"));
            }
        } catch (Exception e) {
            overview.put("userStats", Map.of("totalUsers", 0, "adminCount", 0, "customerCount", 0));
        }

        try {
            Map<?, ?> productResponse = restTemplate.getForObject("http://localhost:8082/api/products/admin/stats", Map.class);
            if (productResponse != null && productResponse.containsKey("data")) {
                overview.put("productStats", productResponse.get("data"));
            }
        } catch (Exception e) {
            overview.put("productStats", Map.of("totalProducts", 0, "totalCategories", 0, "lowStockCount", 0));
        }

        try {
            Map<?, ?> paymentResponse = restTemplate.getForObject("http://localhost:8084/api/orders/admin/stats", Map.class);
            if (paymentResponse != null && paymentResponse.containsKey("data")) {
                overview.put("orderStats", paymentResponse.get("data"));
            }
        } catch (Exception e) {
            overview.put("orderStats", Map.of("totalOrders", 0, "totalRevenue", 0, "pendingOrders", 0));
        }

        overview.put("success", true);
        overview.put("message", "Dashboard overview stats compiled successfully");
        return ResponseEntity.ok(overview);
    }
}
