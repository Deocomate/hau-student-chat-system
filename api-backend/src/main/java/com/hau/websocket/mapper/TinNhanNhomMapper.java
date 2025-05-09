package com.hau.websocket.mapper;

import com.hau.websocket.dto.request.TinNhanNhomCreateRequest;
import com.hau.websocket.dto.response.TinNhanNhomResponse;
import com.hau.websocket.entity.TinNhanNhom;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface TinNhanNhomMapper {

    // nhomId và nguoiGuiId sẽ được set trong service
    @Mapping(target = "nhomId", ignore = true)
    @Mapping(target = "nguoiGuiId", ignore = true)
    TinNhanNhom toTinNhanNhom(TinNhanNhomCreateRequest tinNhanNhomCreateRequest);

    // nguoiGuiInfo sẽ được set thủ công trong service
    @Mapping(target = "nguoiGuiInfo", ignore = true)
    @Mapping(target = "thoiGianGui", source = "thoiGianGui")
    TinNhanNhomResponse toTinNhanNhomResponse(TinNhanNhom tinNhanNhom);
}