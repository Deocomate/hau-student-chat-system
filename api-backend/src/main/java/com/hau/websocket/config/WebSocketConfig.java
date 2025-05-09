package com.hau.websocket.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Autowired
    private JwtAuthChannelInterceptor jwtAuthChannelInterceptor;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Sử dụng SimpleBroker cho các topic bắt đầu bằng "/topic" và "/queue"
        // "/topic" thường dùng cho public messages (broadcast)
        // "/queue" thường dùng cho user-specific messages
        config.enableSimpleBroker("/topic", "/queue");
        // Prefix cho các message được gửi từ client đến server (qua @MessageMapping)
        config.setApplicationDestinationPrefixes("/app");
        // Cho phép gửi tin nhắn trực tiếp đến user cụ thể
        config.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Endpoint để client kết nối WebSocket
        // withSockJS() để hỗ trợ fallback nếu trình duyệt không hỗ trợ WebSocket thuần
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("http://localhost:3000")
                .withSockJS();
        // Chỉ /ws nếu không cần SockJS
        // registry.addEndpoint("/ws").setAllowedOriginPatterns("*");
    }
    
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(jwtAuthChannelInterceptor);
    }
}