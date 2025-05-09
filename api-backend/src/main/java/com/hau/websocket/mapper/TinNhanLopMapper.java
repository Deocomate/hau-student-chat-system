/* ===== TinNhanLopMapper.java (Giữ nguyên hoặc điều chỉnh nhẹ) ===== */
package com.hau.websocket.mapper;

import com.hau.websocket.dto.request.TinNhanLopCreateRequest;
import com.hau.websocket.dto.response.TinNhanLopResponse;
// import com.hau.websocket.entity.NguoiDung; // Không cần thiết nếu service xử lý việc lấy NguoiDung
import com.hau.websocket.entity.TinNhanLop;
// import com.hau.websocket.dto.response.UserChatInfoResponse; // TinNhanLopResponse đã import
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
// import org.mapstruct.Named; // Bỏ nếu không dùng qualifiedByName

@Mapper(componentModel = "spring")
public interface TinNhanLopMapper {

    @Mapping(target = "lopHocId", ignore = true) // lopHocId sẽ được set trong service
    @Mapping(target = "nguoiGuiId", ignore = true) // nguoiGuiId sẽ được set trong service
    TinNhanLop toTinNhanLop(TinNhanLopCreateRequest tinNhanLopCreateRequest);

    // nguoiGuiInfo sẽ được set thủ công trong service sau khi map
    // Do đó, không cần source = "nguoiGuiId" và qualifiedByName ở đây nữa
    @Mapping(target = "nguoiGuiInfo", ignore = true)
    @Mapping(target = "thoiGianGui", source = "thoiGianGui") // Đảm bảo Timestamp (từ entity) sang LocalDateTime (trong DTO)
    TinNhanLopResponse toTinNhanLopResponse(TinNhanLop tinNhanLop);
}