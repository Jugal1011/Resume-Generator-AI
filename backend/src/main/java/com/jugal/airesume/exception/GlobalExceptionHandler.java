package com.jugal.airesume.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.put(fe.getField(), fe.getDefaultMessage() == null ? "must not be blank" : fe.getDefaultMessage());
        }
        String summary = fieldErrors.isEmpty()
                ? "Validation failed for request payload."
                : "Invalid fields: " + String.join(", ", fieldErrors.keySet());
        return build(HttpStatus.BAD_REQUEST, summary, fieldErrors);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleBadJson(HttpMessageNotReadableException ex) {
        return build(HttpStatus.BAD_REQUEST, "Malformed JSON request body.", null);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalState(IllegalStateException ex) {
        String message = ex.getMessage() == null ? "Request could not be completed." : ex.getMessage();
        String lower = message.toLowerCase();

        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        if (lower.contains("create master profile first")) {
            status = HttpStatus.NOT_FOUND;
        } else if (lower.contains("402") || lower.contains("prepaidcreditsrequired") || lower.contains("payment required")) {
            status = HttpStatus.PAYMENT_REQUIRED;
        } else if (lower.contains("401") || lower.contains("unauthorized") || lower.contains("invalid api key")
                || lower.contains("hf_token")) {
            status = HttpStatus.UNAUTHORIZED;
        } else if (lower.contains("invalid profile identity")) {
            status = HttpStatus.UNPROCESSABLE_ENTITY;
        } else if (lower.contains("failed to analyze") || lower.contains("ai resume generation failed")) {
            status = HttpStatus.BAD_GATEWAY;
        }

        return build(status, message, null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleUnexpected(Exception ex) {
        String message = ex.getMessage() == null ? ex.getClass().getSimpleName() : ex.getMessage();
        return build(HttpStatus.INTERNAL_SERVER_ERROR, message, null);
    }

    private ResponseEntity<Map<String, Object>> build(
            HttpStatus status,
            String message,
            Map<String, String> fieldErrors) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", Instant.now().toString());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        if (fieldErrors != null && !fieldErrors.isEmpty()) {
            body.put("fieldErrors", fieldErrors);
        }
        return ResponseEntity.status(status)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body);
    }
}
