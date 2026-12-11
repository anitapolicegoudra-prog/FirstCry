package com.firstcry.gateway.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.*;

@RestController
public class GatewayProxyController {

    private static final Logger logger = LoggerFactory.getLogger(GatewayProxyController.class);

    @Autowired
    private RestTemplate restTemplate;

    private static final String AUTH_SERVICE_URL = "http://localhost:8081";
    private static final String PRODUCT_SERVICE_URL = "http://localhost:8082";
    private static final String CART_SERVICE_URL = "http://localhost:8083";
    private static final String PAYMENT_SERVICE_URL = "http://localhost:8084";

    @RequestMapping(value = {
            "/api/auth/**",
            "/api/products/**",
            "/api/categories/**",
            "/api/chatbot/**",
            "/api/cart/**",
            "/api/wishlist/**",
            "/api/payments/**",
            "/api/orders/**"
    })
    public ResponseEntity<?> routeRequest(
            HttpServletRequest request,
            HttpMethod method,
            @RequestBody(required = false) byte[] body) {

        String path = request.getRequestURI();
        String queryString = request.getQueryString();
        String authHeader = request.getHeader("Authorization");

        // Enforce Admin RBAC at the Gateway for administrative endpoints
        if (requiresAdminRole(path, method)) {
            ResponseEntity<Map<String, Object>> authError = verifyRole(authHeader, true);
            if (authError != null) return authError;
        } else if (requiresAuthenticatedUser(path, method)) {
            ResponseEntity<Map<String, Object>> authError = verifyRole(authHeader, false);
            if (authError != null) return authError;
        }

        String targetBaseUrl;
        if (path.startsWith("/api/auth")) {
            targetBaseUrl = AUTH_SERVICE_URL;
        } else if (path.startsWith("/api/products") || path.startsWith("/api/categories") || path.startsWith("/api/chatbot")) {
            targetBaseUrl = PRODUCT_SERVICE_URL;
        } else if (path.startsWith("/api/cart") || path.startsWith("/api/wishlist")) {
            targetBaseUrl = CART_SERVICE_URL;
        } else if (path.startsWith("/api/payments") || path.startsWith("/api/orders")) {
            targetBaseUrl = PAYMENT_SERVICE_URL;
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Collections.singletonMap("error", "No route for path: " + path));
        }

        String targetUrl = targetBaseUrl + path + (queryString != null ? "?" + queryString : "");

        try {
            HttpHeaders headers = new HttpHeaders();
            Enumeration<String> headerNames = request.getHeaderNames();
            while (headerNames != null && headerNames.hasMoreElements()) {
                String headerName = headerNames.nextElement();
                if (!headerName.equalsIgnoreCase("host") && !headerName.equalsIgnoreCase("content-length")) {
                    Enumeration<String> headerValues = request.getHeaders(headerName);
                    while (headerValues.hasMoreElements()) {
                        headers.add(headerName, headerValues.nextElement());
                    }
                }
            }

            HttpEntity<byte[]> entity = new HttpEntity<>(body, headers);
            ResponseEntity<byte[]> response = restTemplate.exchange(new URI(targetUrl), method, entity, byte[].class);

            HttpHeaders responseHeaders = new HttpHeaders();
            response.getHeaders().forEach((k, v) -> {
                if (!k.equalsIgnoreCase("Transfer-Encoding")) {
                    responseHeaders.put(k, v);
                }
            });

            return new ResponseEntity<>(response.getBody(), responseHeaders, response.getStatusCode());

        } catch (HttpStatusCodeException ex) {
            HttpHeaders errHeaders = new HttpHeaders();
            errHeaders.setContentType(MediaType.APPLICATION_JSON);
            return new ResponseEntity<>(ex.getResponseBodyAsByteArray(), errHeaders, ex.getStatusCode());
        } catch (Exception ex) {
            logger.error("Error proxying request to {}: {}", targetUrl, ex.getMessage());
            Map<String, Object> err = new HashMap<>();
            err.put("success", false);
            err.put("message", "Service temporarily unavailable: " + ex.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(err);
        }
    }

    private boolean requiresAdminRole(String path, HttpMethod method) {
        if (path.contains("/admin/")) return true;
        if (path.startsWith("/api/products") && !path.endsWith("/reviews")) {
            return method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.DELETE || method == HttpMethod.PATCH;
        }
        if (path.startsWith("/api/categories")) {
            return method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.DELETE;
        }
        if (path.startsWith("/api/orders/") && path.endsWith("/status") && method == HttpMethod.PUT) {
            return true;
        }
        return false;
    }

    private boolean requiresAuthenticatedUser(String path, HttpMethod method) {
        if (path.startsWith("/api/payments/") || path.startsWith("/api/orders/")) {
            return true;
        }
        return false;
    }

    private ResponseEntity<Map<String, Object>> verifyRole(String authHeader, boolean requireAdmin) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Authentication required. Please log in."));
        }
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", authHeader);
            ResponseEntity<Map> meResp = restTemplate.exchange(
                    AUTH_SERVICE_URL + "/api/auth/me",
                    HttpMethod.GET,
                    new HttpEntity<>(headers),
                    Map.class
            );
            if (!meResp.getStatusCode().is2xxSuccessful() || meResp.getBody() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("success", false, "message", "Invalid or expired session."));
            }
            if (requireAdmin) {
                Object dataObj = meResp.getBody().get("data");
                if (dataObj instanceof Map<?, ?> userMap) {
                    Object role = userMap.get("role");
                    if (!"ROLE_ADMIN".equals(String.valueOf(role))) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("success", false, "message", "Administrator access required."));
                    }
                }
            }
            return null;
        } catch (HttpStatusCodeException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Session expired or invalid token."));
        } catch (Exception ex) {
            logger.warn("Auth verification unavailable: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("success", false, "message", "Auth service unavailable for token verification."));
        }
    }
}
