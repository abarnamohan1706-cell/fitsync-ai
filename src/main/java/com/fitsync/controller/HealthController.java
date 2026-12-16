package com.fitsync.controller;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Basic health-check controller to verify the backend REST API is up and running.
 */
@RestController
@RequestMapping("/api")
public class HealthController {

    /**
     * Returns a JSON status payload confirming the FitSync AI service is healthy.
     *
     * @return HTTP 200 OK with health status details
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "UP");
        response.put("application", "FitSync AI");
        response.put("message", "FitSync AI backend is running successfully");
        response.put("timestamp", Instant.now().toString());
        return ResponseEntity.ok(response);
    }
}
