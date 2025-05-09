package com.hau.websocket.mapper;

import com.hau.websocket.dto.response.GroupInfoForConversationResponse;
import com.hau.websocket.dto.response.NhomResponse;
import com.hau.websocket.entity.Nhom;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface NhomMapper {
    NhomResponse toNhomResponse(Nhom nhom);

    @Mapping(target = "anhDaiDienNhom", source = "anhDaiDienNhom") // Đảm bảo source và target đúng
    GroupInfoForConversationResponse toGroupInfoForConversationResponse(Nhom nhom);
}