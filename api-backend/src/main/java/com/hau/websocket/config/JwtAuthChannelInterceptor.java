package com.hau.websocket.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthChannelInterceptor implements ChannelInterceptor {

    private final JwtDecoder jwtDecoder; // Sử dụng CustomJwtDecoder 
    private final JwtAuthenticationConverter jwtAuthenticationConverter;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            String authorizationHeader = accessor.getFirstNativeHeader("Authorization");
            log.debug("Attempting to authenticate WebSocket connection. Authorization header: {}", authorizationHeader);

            if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
                String token = authorizationHeader.substring(7);
                try {
                    Jwt jwt = jwtDecoder.decode(token);
                    Authentication authentication = jwtAuthenticationConverter.convert(jwt);
                    if (authentication != null && authentication.isAuthenticated()) {
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        accessor.setUser(authentication); // Quan trọng: Gán user cho WebSocket session
                        log.info("User '{}' authenticated successfully for WebSocket session.", authentication.getName());
                    } else {
                        log.warn("WebSocket authentication failed for token: {}. Authentication object was null or not authenticated.", token);
                    }
                } catch (Exception e) {
                    log.error("Error authenticating WebSocket connection with token {}: {}", token, e.getMessage(), e);
                    // Không ném lỗi ở đây để client không bị ngắt kết nối ngay lập tức nếu token không hợp lệ.
                    // Việc kiểm soát truy cập sẽ được thực hiện ở tầng message
                }
            } else {
                log.warn("WebSocket connection attempt without Authorization Bearer token.");
            }
        }
        return message;
    }
} 