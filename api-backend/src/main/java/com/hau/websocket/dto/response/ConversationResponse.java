package com.hau.websocket.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationResponse {
    private String cuocTroChuyenId;
    private UserChatInfoResponse otherUser;
    private TinNhanResponse lastMessage;
    private LocalDateTime lastMessageTime; // Dùng để sắp xếp
}