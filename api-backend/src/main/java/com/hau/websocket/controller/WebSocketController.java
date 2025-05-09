package com.hau.websocket.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

/**
 * Controller to handle WebSocket message mappings.
 * This class handles messages sent from clients to the server through WebSocket.
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class WebSocketController {

    /**
     * Handles client heartbeat to keep WebSocket connection alive.
     * Can be used by clients to check if their connection is still active.
     * 
     * @param headerAccessor Headers of the STOMP message
     * @param principal User principal provided by Spring Security via the WebSocket connection
     * @return Status message to be sent back to the requesting user only
     */
    @MessageMapping("/heartbeat")
    @SendToUser("/queue/status")
    public Map<String, Object> handleHeartbeat(SimpMessageHeaderAccessor headerAccessor, Principal principal) {
        log.debug("Received heartbeat from user: {}", principal.getName());
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "connected");
        response.put("userId", principal.getName());
        response.put("timestamp", System.currentTimeMillis());
        
        return response;
    }
    
    /**
     * Handles user activity status changes.
     * Can be used to broadcast when a user becomes online/offline or changes status.
     * 
     * @param payload The status payload from the client
     * @param principal User principal provided by Spring Security via the WebSocket connection
     * @return Status confirmation to the requesting user
     */
    @MessageMapping("/status")
    @SendToUser("/queue/status")
    public Map<String, Object> handleStatusUpdate(@Payload Map<String, Object> payload, Principal principal) {
        String status = (String) payload.getOrDefault("status", "unknown");
        log.info("User {} status changed to: {}", principal.getName(), status);
        
        // Here you could broadcast the status to friends/contacts of this user
        // using SimpMessagingTemplate.convertAndSend()
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "updated");
        response.put("currentStatus", status);
        response.put("timestamp", System.currentTimeMillis());
        
        return response;
    }
} 