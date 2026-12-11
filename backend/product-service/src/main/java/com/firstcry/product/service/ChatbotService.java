package com.firstcry.product.service;

import com.firstcry.product.entity.Product;
import com.firstcry.product.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    private static final Logger logger = LoggerFactory.getLogger(ChatbotService.class);

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Value("${app.ai.api-key:}")
    private String geminiApiKey;

    @Value("${app.ai.model:gemini-2.0-flash}")
    private String geminiModel;

    public Map<String, Object> ask(String userMessage, boolean authenticated) {
        String cleanQuery = userMessage == null ? "" : userMessage.trim();
        if (cleanQuery.isEmpty()) {
            return Map.of(
                    "reply", "Hi there! I am the FirstCry Baby Care Assistant. Ask me about baby clothing, toys, diapers, age recommendations, delivery, or returns!",
                    "recommendations", Collections.emptyList(),
                    "source", "builtin"
            );
        }

        List<Product> allProducts = productRepository.findAll();
        List<Product> matched = findRelevantProducts(cleanQuery, allProducts);
        List<Map<String, Object>> recommendations = matched.stream().limit(4).map(this::toProductSummary).collect(Collectors.toList());

        // Never invent order data
        String lower = cleanQuery.toLowerCase();
        if (lower.contains("my order") || lower.contains("track order") || lower.contains("order status") || lower.contains("where is my")) {
            String orderMsg = authenticated
                    ? "You can view your real-time order status, tracking details, and payment status on your **Order History** page (`/orders`). If you need to cancel an eligible order, you can do so directly from there."
                    : "For your privacy and security, I can't view personal order details without you signing in. Please **Login** (`/login`) and visit **Order History** (`/orders`) to view and track your orders.";
            return Map.of("reply", orderMsg, "recommendations", Collections.emptyList(), "source", "policy");
        }

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String aiReply = callGemini(cleanQuery, allProducts, matched);
                if (aiReply != null && !aiReply.isBlank()) {
                    return Map.of("reply", aiReply, "recommendations", recommendations, "source", "gemini");
                }
            } catch (Exception ex) {
                logger.warn("Gemini API call failed, using catalog fallback: {}", ex.getMessage());
            }
        }

        String fallbackReply = buildCatalogFallbackReply(cleanQuery, matched, allProducts);
        return Map.of("reply", fallbackReply, "recommendations", recommendations, "source", "catalog-assistant");
    }

    @SuppressWarnings("unchecked")
    private String callGemini(String userMessage, List<Product> allProducts, List<Product> matched) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

        List<Product> contextProducts = matched.isEmpty() ? allProducts.stream().limit(10).collect(Collectors.toList()) : matched;
        String catalogContext = contextProducts.stream()
                .map(p -> String.format("- [ID:%d] %s | Category: %s | Brand: %s | Age: %s | Price: Rs.%s (MRP Rs.%s) | Stock: %d (%s)",
                        p.getId(), p.getName(), p.getCategory(), p.getBrand(), p.getAgeGroup(),
                        p.getPrice(), p.getOriginalPrice(), p.getStockQuantity(), p.getAvailability()))
                .collect(Collectors.joining("\n"));

        String systemPrompt = "You are FirstCry's friendly, helpful baby & kids shopping assistant.\n"
                + "Store policies:\n"
                + "- Free express delivery on orders >= Rs.499 (Rs.50 below Rs.499).\n"
                + "- Automatic 10% OFF (FIRSTCRY10) on cart subtotal >= Rs.1000.\n"
                + "- Payment methods: PhonePe, Razorpay, and Cash on Delivery.\n"
                + "- 14-day hassle-free returns on unused items with tags intact.\n"
                + "- Orders in PLACED or PROCESSING status can be cancelled from /orders.\n"
                + "- NEVER invent customer order IDs, tracking numbers, or personal data.\n"
                + "- Always ground product prices & availability strictly in this live catalog:\n"
                + catalogContext + "\n\nUser question: " + userMessage;

        Map<String, Object> part = Map.of("text", systemPrompt);
        Map<String, Object> content = Map.of("parts", List.of(part));
        Map<String, Object> payload = Map.of("contents", List.of(content));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        ResponseEntity<Map> resp = restTemplate.postForEntity(url, new HttpEntity<>(payload, headers), Map.class);

        if (resp.getStatusCode().is2xxSuccessful() && resp.getBody() != null) {
            Object candidatesObj = resp.getBody().get("candidates");
            if (candidatesObj instanceof List<?> candidates && !candidates.isEmpty()) {
                Map<?, ?> first = (Map<?, ?>) candidates.get(0);
                Map<?, ?> contentMap = (Map<?, ?>) first.get("content");
                if (contentMap != null && contentMap.get("parts") instanceof List<?> parts && !parts.isEmpty()) {
                    Map<?, ?> firstPart = (Map<?, ?>) parts.get(0);
                    Object text = firstPart.get("text");
                    if (text != null) return text.toString().trim();
                }
            }
        }
        return null;
    }

    private String buildCatalogFallbackReply(String query, List<Product> matched, List<Product> allProducts) {
        String q = query.toLowerCase();

        if (q.contains("return") || q.contains("refund") || q.contains("cancel")) {
            return "FirstCry offers **14-day hassle-free returns** on unused products with original tags. Refunds are processed to your original payment method within 5–7 business days. You can cancel orders in **PLACED** or **PROCESSING** status directly from **Order History** (`/orders`).";
        }
        if (q.contains("delivery") || q.contains("shipping") || q.contains("free")) {
            return "We offer **Free Express Delivery** on all orders of **₹499 or above** (₹50 delivery charge below ₹499). Orders above **₹1,000** also get an automatic **10% extra discount**! Standard delivery takes 2–4 business days.";
        }
        if (q.contains("payment") || q.contains("phonepe") || q.contains("razorpay") || q.contains("cod") || q.contains("cash")) {
            return "We support **PhonePe**, **Razorpay** (UPI/Cards/Netbanking), and **Cash on Delivery (COD)** at checkout (`/checkout`).";
        }
        if (q.contains("help") || q.contains("navigate") || q.contains("where") || q.contains("page")) {
            return "Here are quick links to help you navigate FirstCry:\n"
                    + "• **Shop All Products**: `/products`\n"
                    + "• **Wishlist**: `/wishlist`\n"
                    + "• **Shopping Cart**: `/cart`\n"
                    + "• **Order History & Tracking**: `/orders`\n"
                    + "• **My Profile**: `/profile`";
        }

        if (!matched.isEmpty()) {
            StringBuilder sb = new StringBuilder("Here are some great FirstCry picks matching your request:\n\n");
            for (Product p : matched.stream().limit(3).collect(Collectors.toList())) {
                String stockLabel = p.getStockQuantity() > 0 ? "In Stock (" + p.getStockQuantity() + " left)" : "Out of Stock";
                sb.append(String.format("• **%s** (%s, Age %s) — **₹%s** • %s\n",
                        p.getName(), p.getCategory(), p.getAgeGroup(), p.getPrice(), stockLabel));
            }
            sb.append("\nClick any product card below to view full details or add it to your cart!");
            return sb.toString();
        }

        return "Welcome to FirstCry! We currently have **" + allProducts.size()
                + " baby & kids essentials** across 16 categories including Baby Clothing, Toys, Diapers, Skincare, Feeding, Footwear, and Nursery. Try asking something like *\"Suggest toys for 1-2Y\"*, *\"Show diapers under ₹1000\"*, or *\"What is your return policy?\"*";
    }

    private List<Product> findRelevantProducts(String query, List<Product> allProducts) {
        String q = query.toLowerCase();
        List<String> tokens = Arrays.stream(q.split("[^a-z0-9-]+"))
                .filter(t -> t.length() >= 2 && !STOP_WORDS.contains(t))
                .collect(Collectors.toList());

        if (tokens.isEmpty()) {
            return allProducts.stream().filter(p -> Boolean.TRUE.equals(p.getIsFeatured())).limit(4).collect(Collectors.toList());
        }

        return allProducts.stream()
                .map(p -> new AbstractMap.SimpleEntry<>(p, scoreProduct(p, q, tokens)))
                .filter(e -> e.getValue() > 0)
                .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    private int scoreProduct(Product p, String fullQuery, List<String> tokens) {
        String haystack = (p.getName() + " " + p.getCategory() + " " + p.getBrand() + " " + p.getAgeGroup() + " " + p.getDescription()).toLowerCase();
        int score = 0;
        for (String tok : tokens) {
            if (haystack.contains(tok)) score += 2;
            if (p.getCategory() != null && p.getCategory().toLowerCase().contains(tok)) score += 3;
            if (p.getAgeGroup() != null && p.getAgeGroup().toLowerCase().contains(tok)) score += 3;
        }
        if ((fullQuery.contains("newborn") || fullQuery.contains("infant")) && "0-6M".equalsIgnoreCase(p.getAgeGroup())) {
            score += 4;
        }
        return score;
    }

    private Map<String, Object> toProductSummary(Product p) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", p.getId());
        map.put("name", p.getName());
        map.put("price", p.getPrice());
        map.put("category", p.getCategory());
        map.put("ageGroup", p.getAgeGroup());
        map.put("imageUrl", p.getImageUrl());
        map.put("availability", p.getAvailability());
        return map;
    }

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "for", "and", "with", "show", "me", "suggest", "recommend", "need", "want", "find",
            "baby", "kids", "price", "cost", "how", "much", "is", "are", "best", "good", "please", "can", "you"
    );
}
