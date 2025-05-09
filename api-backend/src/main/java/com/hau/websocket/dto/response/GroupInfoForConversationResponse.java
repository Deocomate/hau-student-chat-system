package com.hau.websocket.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupInfoForConversationResponse {
    private Integer id;
    private String tenNhom;
    private String anhDaiDienNhom; // URL ảnh đại diện nhóm
    private String loaiNhom;
}