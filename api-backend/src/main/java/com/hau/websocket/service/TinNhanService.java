package com.hau.websocket.service;

import com.hau.websocket.dto.request.TinNhanCreateRequest;
import com.hau.websocket.dto.response.*;
import com.hau.websocket.entity.NguoiDung;
import com.hau.websocket.entity.TinNhan;
import com.hau.websocket.exception.AppException;
import com.hau.websocket.mapper.TinNhanMapper;
import com.hau.websocket.repository.TinNhanRepository;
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
public class TinNhanService {
    private final TinNhanRepository tinNhanRepository;
    private final TinNhanMapper tinNhanMapper;
    private final FileService fileService;
    private final NguoiDungService nguoiDungService;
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

    private String generateCuocTroChuyenId(Integer userId1, Integer userId2) {
        if (userId1 == null || userId2 == null) {
            throw new IllegalArgumentException("User IDs cannot be null");
        }
        if (userId1.equals(userId2)) {
            throw new IllegalArgumentException("User IDs cannot be the same for a 1-1 conversation");
        }
        // Sắp xếp ID để đảm bảo tính nhất quán của cuocTroChuyenId
        // Đảm bảo userId1 > userId2 như yêu cầu
        if (userId1 < userId2) {
            Integer temp = userId1;
            userId1 = userId2;
            userId2 = temp;
        }
        return userId1 + "_" + userId2;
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

    private void checkConversationAccess(String cuocTroChuyenId, Integer currentUserId) {
        String[] participants = cuocTroChuyenId.split("_");
        if (participants.length != 2) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Định dạng cuocTroChuyenId không hợp lệ.", null);
        }
        try {
            Integer participant1Id = Integer.valueOf(participants[0]);
            Integer participant2Id = Integer.valueOf(participants[1]);

            if (!currentUserId.equals(participant1Id) && !currentUserId.equals(participant2Id)) {
                throw new AppException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập vào cuộc trò chuyện này.", null);
            }
        } catch (NumberFormatException e) {
            throw new AppException(HttpStatus.BAD_REQUEST, "ID người dùng trong cuocTroChuyenId không hợp lệ.", e);
        }
    }

    public ApiResponse<List<ConversationResponse>> getConversations() {
        Integer currentUserId = getCurrentUserId();
        NguoiDung currentUser = nguoiDungService.findUserById(currentUserId);

        // Lấy tất cả tin nhắn liên quan đến người dùng hiện tại
        List<TinNhan> allMessages = tinNhanRepository.findAllByNguoiGuiIdOrNguoiNhanId(currentUserId);

        // Nhóm tin nhắn theo cuocTroChuyenId và tìm tin nhắn mới nhất cho mỗi cuộc trò chuyện
        Map<String, TinNhan> latestMessagesMap = allMessages.stream()
                .collect(Collectors.toMap(
                        TinNhan::getCuocTroChuyenId,
                        tn -> tn,
                        (tn1, tn2) -> tn1.getThoiGianGui().after(tn2.getThoiGianGui()) ? tn1 : tn2
                ));

        List<ConversationResponse> conversationResponses = new ArrayList<>();
        for (Map.Entry<String, TinNhan> entry : latestMessagesMap.entrySet()) {
            String cuocTroChuyenId = entry.getKey();
            TinNhan lastMessageEntity = entry.getValue();

            String[] participantIds = cuocTroChuyenId.split("_");
            Integer otherUserId = null;
            if (participantIds.length == 2) {
                Integer id1 = Integer.valueOf(participantIds[0]);
                Integer id2 = Integer.valueOf(participantIds[1]);
                otherUserId = currentUserId.equals(id1) ? id2 : id1;
            }

            if (otherUserId != null) {
                NguoiDung otherUserEntity = nguoiDungService.findUserById(otherUserId);
                UserChatInfoResponse otherUserInfo = mapNguoiDungToUserChatInfo(otherUserEntity);

                TinNhanResponse lastMessageResponse = tinNhanMapper.toTinNhanResponse(lastMessageEntity);
                if (lastMessageResponse.getDinhKemUrl() != null && !lastMessageResponse.getDinhKemUrl().isEmpty()) {
                    if (!lastMessageResponse.getDinhKemUrl().startsWith("http") && !lastMessageResponse.getDinhKemUrl().startsWith(fileDownloadPrefix)) {
                        lastMessageResponse.setDinhKemUrl(fileDownloadPrefix + lastMessageResponse.getDinhKemUrl());
                    }
                }

                conversationResponses.add(ConversationResponse.builder()
                        .cuocTroChuyenId(cuocTroChuyenId)
                        .otherUser(otherUserInfo)
                        .lastMessage(lastMessageResponse)
                        .lastMessageTime(lastMessageEntity.getThoiGianGui().toLocalDateTime())
                        .build());
            }
        }

        // Sắp xếp theo thời gian tin nhắn gần nhất được cập nhật (giảm dần)
        conversationResponses.sort(Comparator.comparing(ConversationResponse::getLastMessageTime, Comparator.nullsLast(Comparator.reverseOrder())));

        return ApiResponse.<List<ConversationResponse>>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy danh sách cuộc trò chuyện thành công")
                .result(conversationResponses)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<PageResponse<TinNhanResponse>> getMessagesByConversationId(String cuocTroChuyenId, int page, int size) {
        Integer currentUserId = getCurrentUserId();
        checkConversationAccess(cuocTroChuyenId, currentUserId);

        Sort sort = Sort.by("thoiGianGui").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page - 1), size, sort);

        Page<TinNhan> tinNhansPage = tinNhanRepository.findByCuocTroChuyenIdOrderByThoiGianGuiDesc(cuocTroChuyenId, pageable);

        if (tinNhansPage.isEmpty() && !tinNhanRepository.findFirstByCuocTroChuyenIdOrderByThoiGianGuiDesc(cuocTroChuyenId).isPresent()) {
            // Không có cuoc_tro_chuyen_id nào thỏa mãn, trả về list rỗng
            return ApiResponse.<PageResponse<TinNhanResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Không tìm thấy cuộc trò chuyện hoặc không có tin nhắn.")
                    .result(PageResponse.<TinNhanResponse>builder()
                            .currentPage(page)
                            .totalPages(0)
                            .totalElements(0L)
                            .pageSize(size)
                            .data(Collections.emptyList())
                            .build())
                    .timestamp(LocalDateTime.now())
                    .build();
        }

        List<TinNhanResponse> tinNhanResponseList = tinNhansPage.map(tinNhan -> {
            TinNhanResponse res = tinNhanMapper.toTinNhanResponse(tinNhan);
            if (res.getDinhKemUrl() != null && !res.getDinhKemUrl().isEmpty()) {
                if (!res.getDinhKemUrl().startsWith("http") && !res.getDinhKemUrl().startsWith(fileDownloadPrefix)) {
                    res.setDinhKemUrl(fileDownloadPrefix + res.getDinhKemUrl());
                }
            }
            return res;
        }).toList();

        return ApiResponse.<PageResponse<TinNhanResponse>>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy tin nhắn thành công")
                .result(PageResponse.<TinNhanResponse>builder()
                        .currentPage(page)
                        .totalPages(tinNhansPage.getTotalPages())
                        .totalElements(tinNhansPage.getTotalElements())
                        .pageSize(tinNhansPage.getSize())
                        .data(tinNhanResponseList)
                        .build())
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<TinNhanResponse> createMessage(Integer nguoiNhanId, TinNhanCreateRequest tinNhanCreateRequest, MultipartFile multipartFile) throws IOException {
        Integer nguoiGuiId = getCurrentUserId();
        NguoiDung nguoiGui = nguoiDungService.findUserById(nguoiGuiId);
        NguoiDung nguoiNhan = nguoiDungService.findUserById(nguoiNhanId); // Kiểm tra người nhận tồn tại

        String cuocTroChuyenId = generateCuocTroChuyenId(nguoiGuiId, nguoiNhanId);

        TinNhan tinNhan = tinNhanMapper.toTinNhan(tinNhanCreateRequest);
        tinNhan.setNguoiGuiId(nguoiGuiId);
        tinNhan.setNguoiNhanId(nguoiNhanId);
        tinNhan.setCuocTroChuyenId(cuocTroChuyenId);
        // thoiGianGui sẽ được tự động set bởi @CreationTimestamp

        if (multipartFile != null && !multipartFile.isEmpty()) {
            var fileResponse = fileService.uploadFile(multipartFile);
            tinNhan.setDinhKemUrl(fileResponse.getUrl());
            tinNhan.setDinhKemTenGoc(fileResponse.getOriginalFileName());
            tinNhan.setDinhKemLoai(fileResponse.getContentType());
        }

        TinNhan savedTinNhan = tinNhanRepository.save(tinNhan);
        TinNhanResponse tinNhanResponse = tinNhanMapper.toTinNhanResponse(savedTinNhan);
        if (tinNhanResponse.getDinhKemUrl() != null && !tinNhanResponse.getDinhKemUrl().isEmpty()) {
            if (!tinNhanResponse.getDinhKemUrl().startsWith("http") && !tinNhanResponse.getDinhKemUrl().startsWith(fileDownloadPrefix)) {
                tinNhanResponse.setDinhKemUrl(fileDownloadPrefix + tinNhanResponse.getDinhKemUrl());
            }
        }

        // Gửi tin nhắn qua WebSocket cho người nhận
        messagingTemplate.convertAndSendToUser(
                nguoiNhan.getId().toString(),          // User ID của người nhận
                "/queue/messages",                     // Destination cho user-specific messages
                tinNhanResponse                        // Payload là TinNhanResponse
        );

        // Gửi tin nhắn qua WebSocket cho người gửi
        messagingTemplate.convertAndSendToUser(
                nguoiGui.getId().toString(),           // User ID của người gửi
                "/queue/messages",
                tinNhanResponse
        );

        log.info("Sent private message via WebSocket to user {} and user {}: {}",
                nguoiNhan.getId(), nguoiGui.getId(), tinNhanResponse);

        return ApiResponse.<TinNhanResponse>builder()
                .status(HttpStatus.CREATED.value())
                .message("Đã gửi tin nhắn")
                .result(tinNhanResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public void deleteMessageById(Integer tinNhanId) {
        Integer currentUserId = getCurrentUserId();
        TinNhan tinNhan = tinNhanRepository.findById(tinNhanId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Tin nhắn không tồn tại", null));

        if (!tinNhan.getNguoiGuiId().equals(currentUserId)) {
            throw new AppException(HttpStatus.FORBIDDEN, "Bạn không có quyền xóa tin nhắn này", null);
        }

        if (tinNhan.getDinhKemUrl() != null && !tinNhan.getDinhKemUrl().isEmpty()) {
            try {
                fileService.deleteFile(tinNhan.getDinhKemUrl());
                log.info("Deleted attachment {} for message id {}", tinNhan.getDinhKemUrl(), tinNhanId);
            } catch (IOException e) {
                log.error("Could not delete attachment {} for message id {}: {}", tinNhan.getDinhKemUrl(), tinNhanId, e.getMessage());
            }
        }

        tinNhanRepository.delete(tinNhan);
        log.info("Deleted message with id {} by user {}", tinNhanId, currentUserId);

        // Thông báo xóa tin nhắn qua WebSocket
        Map<String, Object> deleteNotification = new HashMap<>();
        deleteNotification.put("type", "MESSAGE_DELETED");
        deleteNotification.put("messageId", tinNhanId);
        deleteNotification.put("conversationId", tinNhan.getCuocTroChuyenId());

        // Gửi thông báo cho cả người gửi và người nhận
//        messagingTemplate.convertAndSendToUser(
//                tinNhan.getNguoiGuiId().toString(),
//                "/queue/notifications",
//                deleteNotification
//        );
//

        messagingTemplate.convertAndSendToUser(
                tinNhan.getNguoiNhanId().toString(),
                "/queue/notifications",
                deleteNotification
        );
    }
}
