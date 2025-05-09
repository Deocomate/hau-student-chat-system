package com.hau.websocket.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserChatInfoResponse {
    private Integer id;
    private String hoTen;
    private String anhDaiDien;
    private String maDangNhap;
}