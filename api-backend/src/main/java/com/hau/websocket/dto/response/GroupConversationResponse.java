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
public class GroupConversationResponse {
    private GroupInfoForConversationResponse groupInfo;
    private TinNhanNhomResponse lastMessage;
    private LocalDateTime lastMessageTime;
}