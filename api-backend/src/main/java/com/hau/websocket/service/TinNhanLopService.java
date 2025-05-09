/* ===== TinNhanLopService.java (Sửa đổi) ===== */
package com.hau.websocket.service;

import com.hau.websocket.dto.request.TinNhanLopCreateRequest;
import com.hau.websocket.dto.response.ApiResponse;
import com.hau.websocket.dto.response.FileResponse;
import com.hau.websocket.dto.response.PageResponse;
import com.hau.websocket.dto.response.TinNhanLopResponse;
import com.hau.websocket.dto.response.UserChatInfoResponse;
import com.hau.websocket.entity.LoaiNguoiDung;
import com.hau.websocket.entity.NguoiDung;
import com.hau.websocket.entity.SinhVien;
import com.hau.websocket.entity.TinNhanLop;
import com.hau.websocket.exception.AppException;
import com.hau.websocket.mapper.TinNhanLopMapper;
import com.hau.websocket.repository.SinhVienRepository;
import com.hau.websocket.repository.TinNhanLopRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TinNhanLopService {
    private final TinNhanLopRepository tinNhanLopRepository;
    private final TinNhanLopMapper tinNhanLopMapper;
    private final FileService fileService;
    private final NguoiDungService nguoiDungService;
    private final SinhVienRepository sinhVienRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Value("${app.file.download-prefix}")
    private String fileDownloadPrefix;

    private Integer getCurrentUserId() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Người dùng chưa được xác thực", null);
        }
        try {
            return Integer.valueOf(authentication.getName());
        } catch (NumberFormatException e) {
            throw new AppException(HttpStatus.INTERNAL_SERVER_ERROR, "ID người dùng không hợp lệ trong context xác thực", e);
        }
    }

    private UserChatInfoResponse mapNguoiDungToUserChatInfo(NguoiDung nguoiDung) {
        if (nguoiDung == null) return null;
        String avatarUrl = null;
        if (nguoiDung.getAnhDaiDien() != null && !nguoiDung.getAnhDaiDien().isEmpty()) {
            if (!nguoiDung.getAnhDaiDien().startsWith("http") && !nguoiDung.getAnhDaiDien().startsWith(fileDownloadPrefix)) {
                avatarUrl = fileDownloadPrefix + nguoiDung.getAnhDaiDien();
            } else {
                avatarUrl = nguoiDung.getAnhDaiDien();
            }
        }
        return UserChatInfoResponse.builder()
                .id(nguoiDung.getId())
                .hoTen(nguoiDung.getHoTen())
                .anhDaiDien(avatarUrl)
                .maDangNhap(nguoiDung.getMaDangNhap())
                .build();
    }

    private TinNhanLopResponse enrichTinNhanLopResponse(TinNhanLop tinNhanLop) {
        TinNhanLopResponse response = tinNhanLopMapper.toTinNhanLopResponse(tinNhanLop);
        NguoiDung nguoiGui = nguoiDungService.findUserById(tinNhanLop.getNguoiGuiId());
        response.setNguoiGuiInfo(mapNguoiDungToUserChatInfo(nguoiGui));

        if (response.getDinhKemUrl() != null && !response.getDinhKemUrl().isEmpty()) {
            if (!response.getDinhKemUrl().startsWith(fileDownloadPrefix) && !response.getDinhKemUrl().startsWith("http")) {
                response.setDinhKemUrl(fileDownloadPrefix + response.getDinhKemUrl());
            }
        }
        return response;
    }

    public ApiResponse<PageResponse<TinNhanLopResponse>> getTinNhanLopForCurrentUser(int pageIndex, int pageSize) {
        Integer currentUserId = getCurrentUserId();
        NguoiDung currentUser = nguoiDungService.findUserById(currentUserId);
        Integer lopHocIdCuaSinhVien = null;

        if (currentUser.getLoaiTaiKhoan() == LoaiNguoiDung.sinh_vien) {
            Optional<SinhVien> sinhVienOpt = sinhVienRepository.findByNguoiDungId(currentUserId);
            if (sinhVienOpt.isPresent()) {
                lopHocIdCuaSinhVien = sinhVienOpt.get().getLopHocId();
            }
        } else if (currentUser.getLoaiTaiKhoan() == LoaiNguoiDung.can_bo_lop) {
            // Cán bộ lớp cũng là sinh viên và thuộc một lớp
            Optional<SinhVien> sinhVienOpt = sinhVienRepository.findByNguoiDungId(currentUserId);
            if (sinhVienOpt.isPresent()) {
                lopHocIdCuaSinhVien = sinhVienOpt.get().getLopHocId();
            }
        }

        if (lopHocIdCuaSinhVien == null) {
            return ApiResponse.<PageResponse<TinNhanLopResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Không có tin nhắn lớp nào cho người dùng này hoặc người dùng không thuộc lớp học nào.")
                    .result(PageResponse.<TinNhanLopResponse>builder()
                            .currentPage(pageIndex)
                            .totalPages(0)
                            .totalElements(0L)
                            .pageSize(pageSize)
                            .data(Collections.emptyList())
                            .build())
                    .timestamp(LocalDateTime.now())
                    .build();
        }

        Sort sort = Sort.by("thoiGianGui").descending();
        Pageable pageable = PageRequest.of(Math.max(0, pageIndex - 1), pageSize, sort);
        Page<TinNhanLop> tinNhansPage = tinNhanLopRepository.findByLopHocId(pageable, lopHocIdCuaSinhVien);

        List<TinNhanLopResponse> tinNhanResponseList = tinNhansPage.getContent().stream()
                .map(this::enrichTinNhanLopResponse)
                .collect(Collectors.toList());

        return ApiResponse.<PageResponse<TinNhanLopResponse>>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy danh sách tin nhắn lớp học thành công")
                .result(PageResponse.<TinNhanLopResponse>builder()
                        .currentPage(pageIndex)
                        .totalPages(tinNhansPage.getTotalPages())
                        .totalElements(tinNhansPage.getTotalElements())
                        .pageSize(tinNhansPage.getSize())
                        .data(tinNhanResponseList)
                        .build())
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<TinNhanLopResponse> createTinNhanLop(
            TinNhanLopCreateRequest tinNhanLopCreateRequest,
            MultipartFile multipartFile) throws IOException {

        Integer nguoiGuiId = getCurrentUserId();
        NguoiDung nguoiGui = nguoiDungService.findUserById(nguoiGuiId);
        Integer determinedLopHocId;

        if (nguoiGui.getLoaiTaiKhoan() == LoaiNguoiDung.sinh_vien || nguoiGui.getLoaiTaiKhoan() == LoaiNguoiDung.can_bo_lop) {
            Optional<SinhVien> sinhVienOpt = sinhVienRepository.findByNguoiDungId(nguoiGuiId);
            if (sinhVienOpt.isPresent() && sinhVienOpt.get().getLopHocId() != null) {
                determinedLopHocId = sinhVienOpt.get().getLopHocId();
            } else {
                throw new AppException(HttpStatus.BAD_REQUEST, "Không tìm thấy thông tin lớp học của bạn để gửi tin nhắn.", null);
            }
        } else {
            throw new AppException(HttpStatus.FORBIDDEN, "Chỉ sinh viên hoặc cán bộ lớp mới có thể gửi tin nhắn vào kênh lớp học.", null);
        }

        TinNhanLop tinNhanLop = tinNhanLopMapper.toTinNhanLop(tinNhanLopCreateRequest);
        tinNhanLop.setLopHocId(determinedLopHocId);
        tinNhanLop.setNguoiGuiId(nguoiGuiId);
        if (multipartFile != null && !multipartFile.isEmpty()) {
            FileResponse fileResponse = fileService.uploadFile(multipartFile);
            tinNhanLop.setDinhKemUrl(fileResponse.getUrl());
            tinNhanLop.setDinhKemTenGoc(fileResponse.getOriginalFileName());
            tinNhanLop.setDinhKemLoai(fileResponse.getContentType());
        }

        TinNhanLop savedTinNhanLop = tinNhanLopRepository.save(tinNhanLop);
        TinNhanLopResponse tinNhanLopResponse = enrichTinNhanLopResponse(savedTinNhanLop);

        // Gửi tin nhắn qua WebSocket đến tất cả thành viên của lớp
        messagingTemplate.convertAndSend("/topic/class/" + determinedLopHocId, tinNhanLopResponse);
        log.info("Sent class message via WebSocket to topic /topic/class/{}: {}", determinedLopHocId, tinNhanLopResponse);

        return ApiResponse.<TinNhanLopResponse>builder()
                .status(HttpStatus.CREATED.value())
                .message("Đã gửi tin nhắn lớp học")
                .result(tinNhanLopResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public void deleteTinNhanLop(Integer tinNhanLopId) {
        Integer currentUserId = getCurrentUserId();
        NguoiDung currentUser = nguoiDungService.findUserById(currentUserId);
        
        TinNhanLop tinNhanLop = tinNhanLopRepository.findById(tinNhanLopId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Tin nhắn lớp học không tồn tại", null));

        boolean canDelete = false;
        if (tinNhanLop.getNguoiGuiId().equals(currentUserId)) { // Người gửi có thể tự xóa tin nhắn của mình
            canDelete = true;
        } else if (currentUser.getLoaiTaiKhoan() == LoaiNguoiDung.can_bo_lop) { // Cán bộ lớp có thể xóa tin nhắn trong lớp mình quản lý
            Optional<SinhVien> sinhVienOpt = sinhVienRepository.findByNguoiDungId(currentUserId);
            if (sinhVienOpt.isPresent() && sinhVienOpt.get().getLopHocId().equals(tinNhanLop.getLopHocId())) {
                canDelete = true;
            }
        }
        
        if (!canDelete) {
            throw new AppException(HttpStatus.FORBIDDEN, "Bạn không có quyền xóa tin nhắn này.", null);
        }

        if (tinNhanLop.getDinhKemUrl() != null && !tinNhanLop.getDinhKemUrl().isEmpty()) {
            try {
                fileService.deleteFile(tinNhanLop.getDinhKemUrl());
                log.info("Deleted attachment {} for class message id {}", tinNhanLop.getDinhKemUrl(), tinNhanLopId);
            } catch (IOException e) {
                log.error("Could not delete attachment {} for class message id {}: {}", tinNhanLop.getDinhKemUrl(), tinNhanLopId, e.getMessage());
            }
        }
        
        tinNhanLopRepository.deleteById(tinNhanLopId);
        log.info("Deleted class message with id {} by user {}", tinNhanLopId, currentUserId);

        // Thông báo xóa tin nhắn qua WebSocket cho tất cả thành viên trong lớp
        Map<String, Object> deleteNotification = new HashMap<>();
        deleteNotification.put("type", "CLASS_MESSAGE_DELETED");
        deleteNotification.put("messageId", tinNhanLopId);
        deleteNotification.put("lopHocId", tinNhanLop.getLopHocId());
        
        messagingTemplate.convertAndSend("/topic/class/" + tinNhanLop.getLopHocId() + "/notifications", deleteNotification);
    }
}