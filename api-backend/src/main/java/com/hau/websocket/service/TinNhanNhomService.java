package com.hau.websocket.service;

import com.hau.websocket.dto.request.TinNhanNhomCreateRequest;
import com.hau.websocket.dto.response.*;
import com.hau.websocket.entity.NguoiDung;
import com.hau.websocket.entity.Nhom;
import com.hau.websocket.entity.ThanhVienNhom;
import com.hau.websocket.entity.TinNhanNhom;
import com.hau.websocket.exception.AppException;
import com.hau.websocket.mapper.NhomMapper;
import com.hau.websocket.mapper.TinNhanNhomMapper;
import com.hau.websocket.repository.NhomRepository;
import com.hau.websocket.repository.ThanhVienNhomRepository;
import com.hau.websocket.repository.TinNhanNhomRepository;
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
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TinNhanNhomService {
    private final TinNhanNhomRepository tinNhanNhomRepository;
    private final TinNhanNhomMapper tinNhanNhomMapper;
    private final FileService fileService;
    private final ThanhVienNhomRepository thanhVienNhomRepository;
    private final NguoiDungService nguoiDungService;
    private final NhomRepository nhomRepository;
    private final NhomMapper nhomMapper;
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

    private TinNhanNhomResponse enrichTinNhanNhomResponse(TinNhanNhom tinNhanNhom) {
        TinNhanNhomResponse response = tinNhanNhomMapper.toTinNhanNhomResponse(tinNhanNhom);
        NguoiDung nguoiGui = nguoiDungService.findUserById(tinNhanNhom.getNguoiGuiId());
        response.setNguoiGuiInfo(mapNguoiDungToUserChatInfo(nguoiGui));

        if (response.getDinhKemUrl() != null && !response.getDinhKemUrl().isEmpty()) {
            if (!response.getDinhKemUrl().startsWith("http") && !response.getDinhKemUrl().startsWith(fileDownloadPrefix)) {
                response.setDinhKemUrl(fileDownloadPrefix + response.getDinhKemUrl());
            }
        }
        return response;
    }
    
    private GroupInfoForConversationResponse enrichGroupInfo(GroupInfoForConversationResponse groupInfo) {
        if (groupInfo.getAnhDaiDienNhom() != null && !groupInfo.getAnhDaiDienNhom().isEmpty()) {
            if (!groupInfo.getAnhDaiDienNhom().startsWith("http") && !groupInfo.getAnhDaiDienNhom().startsWith(fileDownloadPrefix)) {
                groupInfo.setAnhDaiDienNhom(fileDownloadPrefix + groupInfo.getAnhDaiDienNhom());
            }
        }
        return groupInfo;
    }

    // GET /tinnhannhom
    public ApiResponse<List<GroupConversationResponse>> getGroupConversationsForCurrentUser() {
        Integer currentUserId = getCurrentUserId();
        List<ThanhVienNhom> memberships = thanhVienNhomRepository.findAllByNguoiDungId(currentUserId);

        if (memberships.isEmpty()) {
            return ApiResponse.<List<GroupConversationResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Người dùng chưa tham gia nhóm nào.")
                    .result(Collections.emptyList())
                    .timestamp(LocalDateTime.now())
                    .build();
        }

        List<GroupConversationResponse> groupConversations = new ArrayList<>();
        for (ThanhVienNhom membership : memberships) {
            Integer nhomId = membership.getNhomId();
            Optional<Nhom> nhomOpt = nhomRepository.findById(nhomId);
            if (nhomOpt.isPresent()) {
                Nhom nhom = nhomOpt.get();
                GroupInfoForConversationResponse groupInfo = enrichGroupInfo(nhomMapper.toGroupInfoForConversationResponse(nhom));
                
                TinNhanNhomResponse lastMessageResponse = null;
                LocalDateTime lastMessageTime = null;

                Optional<TinNhanNhom> lastMessageOpt = tinNhanNhomRepository.findFirstByNhomIdOrderByThoiGianGuiDesc(nhomId);
                if (lastMessageOpt.isPresent()) {
                    TinNhanNhom lastMessageEntity = lastMessageOpt.get();
                    lastMessageResponse = enrichTinNhanNhomResponse(lastMessageEntity);
                    lastMessageTime = lastMessageEntity.getThoiGianGui().toLocalDateTime();
                }

                groupConversations.add(GroupConversationResponse.builder()
                        .groupInfo(groupInfo)
                        .lastMessage(lastMessageResponse)
                        .lastMessageTime(lastMessageTime) // Có thể null nếu nhóm chưa có tin nhắn
                        .build());
            }
        }

        // Sắp xếp theo thời gian tin nhắn cuối, nhóm không có tin nhắn hoặc lastMessageTime null sẽ ở cuối
        groupConversations.sort(Comparator.comparing(GroupConversationResponse::getLastMessageTime, Comparator.nullsLast(Comparator.reverseOrder())));

        return ApiResponse.<List<GroupConversationResponse>>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy danh sách nhóm chat thành công")
                .result(groupConversations)
                .timestamp(LocalDateTime.now())
                .build();
    }


    // GET /tinnhannhom/{nhom_id}
    public ApiResponse<PageResponse<TinNhanNhomResponse>> getTinNhanNhomByNhomId(int pageIndex, int pageSize, Integer nhomId) {
        Integer currentUserId = getCurrentUserId();
        if (thanhVienNhomRepository.findThanhVienNhomByNhomIdAndNguoiDungId(nhomId, currentUserId).isEmpty()) {
            throw new AppException(HttpStatus.FORBIDDEN, "Người dùng không phải là thành viên của nhóm này", null);
        }

        Sort sort = Sort.by("thoiGianGui").descending();
        Pageable pageable = PageRequest.of(Math.max(0, pageIndex - 1), pageSize, sort);
        Page<TinNhanNhom> tinNhansPage = tinNhanNhomRepository.findByNhomId(pageable, nhomId);

        List<TinNhanNhomResponse> tinNhanResponseList = tinNhansPage.getContent().stream()
                .map(this::enrichTinNhanNhomResponse)
                .collect(Collectors.toList());

        return ApiResponse.<PageResponse<TinNhanNhomResponse>>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy danh sách tin nhắn nhóm thành công")
                .result(
                        PageResponse.<TinNhanNhomResponse>builder()
                                .currentPage(pageIndex)
                                .totalPages(tinNhansPage.getTotalPages())
                                .totalElements(tinNhansPage.getTotalElements())
                                .pageSize(tinNhansPage.getSize())
                                .data(tinNhanResponseList)
                                .build()
                )
                .timestamp(LocalDateTime.now())
                .build();
    }

    // POST /tinnhannhom/{nhom_id}
    public ApiResponse<TinNhanNhomResponse> createTinNhanNhom(Integer nhomId, TinNhanNhomCreateRequest tinNhanNhomCreateRequest, MultipartFile multipartFile) throws IOException {
        Integer nguoiGuiId = getCurrentUserId();
        NguoiDung nguoiGui = nguoiDungService.findUserById(nguoiGuiId);

        if (thanhVienNhomRepository.findThanhVienNhomByNhomIdAndNguoiDungId(nhomId, nguoiGuiId).isEmpty()) {
            throw new AppException(HttpStatus.FORBIDDEN, "Người dùng không phải là thành viên của nhóm này để gửi tin nhắn", null);
        }
        if (!nhomRepository.existsById(nhomId)) {
            throw new AppException(HttpStatus.NOT_FOUND, "Nhóm không tồn tại", null);
        }

        TinNhanNhom tinNhanNhom = tinNhanNhomMapper.toTinNhanNhom(tinNhanNhomCreateRequest);
        tinNhanNhom.setNhomId(nhomId);
        tinNhanNhom.setNguoiGuiId(nguoiGuiId);
        if (multipartFile != null && !multipartFile.isEmpty()) {
            var fileResponse = fileService.uploadFile(multipartFile);
            tinNhanNhom.setDinhKemUrl(fileResponse.getUrl());
            tinNhanNhom.setDinhKemTenGoc(fileResponse.getOriginalFileName());
            tinNhanNhom.setDinhKemLoai(fileResponse.getContentType());
        }

        TinNhanNhom savedTinNhanNhom = tinNhanNhomRepository.save(tinNhanNhom);
        TinNhanNhomResponse tinNhanNhomResponse = enrichTinNhanNhomResponse(savedTinNhanNhom);

        // Gửi tin nhắn qua WebSocket đến tất cả thành viên của nhóm
        messagingTemplate.convertAndSend("/topic/group/" + nhomId, tinNhanNhomResponse);
        log.info("Sent group message via WebSocket to topic /topic/group/{}: {}", nhomId, tinNhanNhomResponse);

        return ApiResponse.<TinNhanNhomResponse>builder()
                .status(HttpStatus.CREATED.value())
                .message("Đã gửi tin nhắn nhóm")
                .result(tinNhanNhomResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }

    // DELETE /tinnhannhom/{id}
    public void deleteTinNhanNhom(Integer tinNhanNhomId) {
        Integer currentUserId = getCurrentUserId();
        TinNhanNhom tinNhanNhom = tinNhanNhomRepository.findById(tinNhanNhomId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Tin nhắn nhóm không tồn tại", null));
        
        boolean canDelete = false;
        if (tinNhanNhom.getNguoiGuiId().equals(currentUserId)) {
            canDelete = true;
        } else {
            Optional<ThanhVienNhom> membershipOpt = thanhVienNhomRepository.findThanhVienNhomByNhomIdAndNguoiDungId(tinNhanNhom.getNhomId(), currentUserId);
            if (membershipOpt.isPresent()) {
                ThanhVienNhom membership = membershipOpt.get();
                // Giả sử vai trò quản trị viên được định nghĩa là "QuanTriVien", "TruongNhom", "PhoNhom", etc.
                List<String> adminRoles = Arrays.asList("QuanTriVien", "TruongNhom", "PhoNhom"); // Cấu hình các vai trò admin
                if (adminRoles.contains(membership.getVaiTroTrongNhom())) {
                    canDelete = true;
                }
            }
        }

        if (!canDelete) {
            throw new AppException(HttpStatus.FORBIDDEN, "Bạn không có quyền xóa tin nhắn này.", null);
        }

        if (tinNhanNhom.getDinhKemUrl() != null && !tinNhanNhom.getDinhKemUrl().isEmpty()) {
            try {
                fileService.deleteFile(tinNhanNhom.getDinhKemUrl());
                log.info("Deleted attachment {} for group message id {}", tinNhanNhom.getDinhKemUrl(), tinNhanNhomId);
            } catch (IOException e) {
                log.error("Could not delete attachment {} for group message id {}: {}", tinNhanNhom.getDinhKemUrl(), tinNhanNhomId, e.getMessage());
            }
        }
        
        tinNhanNhomRepository.deleteById(tinNhanNhomId);
        log.info("Deleted group message with id {} by user {}", tinNhanNhomId, currentUserId);
        
        // Thông báo xóa tin nhắn qua WebSocket 
        Map<String, Object> deleteNotification = new HashMap<>();
        deleteNotification.put("type", "GROUP_MESSAGE_DELETED");
        deleteNotification.put("messageId", tinNhanNhomId);
        deleteNotification.put("nhomId", tinNhanNhom.getNhomId());
        
        messagingTemplate.convertAndSend("/topic/group/" + tinNhanNhom.getNhomId() + "/notifications", deleteNotification);
    }
}