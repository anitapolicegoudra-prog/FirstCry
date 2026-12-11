package com.firstcry.product.controller;

import com.firstcry.product.dto.ApiResponse;
import com.firstcry.product.service.ChatbotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ChatbotController {

    @Autowired
    private ChatbotService chatbotService;

    @PostMapping("/ask")
    public ResponseEntity<ApiResponse<Map<String, Object>>> ask(
            @RequestBody Map<String, String> payload,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String message = payload.getOrDefault("message", "");
        boolean authenticated = authHeader != null && authHeader.startsWith("Bearer ");
        Map<String, Object> result = chatbotService.ask(message, authenticated);
        return ResponseEntity.ok(ApiResponse.success("Assistant replied", result));
    }
}
