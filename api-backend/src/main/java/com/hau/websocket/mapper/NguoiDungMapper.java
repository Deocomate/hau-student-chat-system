package com.hau.websocket.mapper;

import com.hau.websocket.dto.request.NguoiDungCreateRequest;
import com.hau.websocket.dto.request.NguoiDungUpdateRequest;
import com.hau.websocket.dto.response.NguoiDungResponse;
import com.hau.websocket.entity.NguoiDung;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", 
        uses = {SinhVienMapper.class, CanBoPhongBanMapper.class},
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface NguoiDungMapper {
    NguoiDung toNguoiDung(NguoiDungCreateRequest nguoiDungCreateRequest);

    void toNguoiDungUpdateRequest(@MappingTarget NguoiDung nguoiDung, NguoiDungUpdateRequest nguoiDungUpdateRequest);

    // Map các trường cơ bản từ NguoiDung entity sang NguoiDungResponse
    // Các trường thongTinSinhVien và thongTinCanBoPhongBan sẽ được set trong service
    @Mapping(target = "thongTinSinhVien", ignore = true)
    @Mapping(target = "thongTinCanBoPhongBan", ignore = true)
    NguoiDungResponse toNguoiDungResponse(NguoiDung nguoiDung);
}
