package com.hau.websocket.controller;

import com.hau.websocket.dto.request.TinNhanCreateRequest;
import com.hau.websocket.dto.response.ApiResponse;
import com.hau.websocket.dto.response.ConversationResponse;
import com.hau.websocket.dto.response.PageResponse;
import com.hau.websocket.dto.response.TinNhanResponse;
import com.hau.websocket.service.TinNhanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/tinnhan") // Thay đổi RequestMapping
public class TinNhanController {
    private final TinNhanService tinNhanService;

    // GET: /tinnhan
    // Lấy thông tin các user có cuộc trò chuyện nhắn tin 1 - 1 với user gốc và tin nhắn gần nhất...
    @GetMapping
    public ResponseEntity<ApiResponse<List<ConversationResponse>>> getConversations() {
        ApiResponse<List<ConversationResponse>> apiResponse = tinNhanService.getConversations();
        return new ResponseEntity<>(apiResponse, HttpStatus.OK);
    }

    // GET: /tinnhan/{cuoc_tro_chuyen_id}
    // Lấy toàn bộ tin nhắn cuộc trò chuyện dựa vào cuộc trò chuyện Id
    @GetMapping("/{cuoc_tro_chuyen_id}")
    public ResponseEntity<ApiResponse<PageResponse<TinNhanResponse>>> getMessagesByConversationId(
            @PathVariable("cuoc_tro_chuyen_id") String cuocTroChuyenId,
            @RequestParam(required = false, defaultValue = "1") int pageIndex,
            @RequestParam(required = false, defaultValue = "10") int pageSize
    ) {
        ApiResponse<PageResponse<TinNhanResponse>> apiResponse = tinNhanService.getMessagesByConversationId(cuocTroChuyenId, pageIndex, pageSize);
        return new ResponseEntity<>(apiResponse, HttpStatus.OK);
    }

    // POST: /tinnhan/{nguoi_nhan_id}
    // Gửi tin nhắn từ user đến người nhận
    @PostMapping("/{nguoi_nhan_id}")
    public ResponseEntity<ApiResponse<TinNhanResponse>> createMessage(
            @PathVariable("nguoi_nhan_id") Integer nguoiNhanId,
            @RequestPart("tinNhan") TinNhanCreateRequest tinNhanCreateRequest, // Chỉ chứa noiDung
            @RequestPart(value = "file", required = false) MultipartFile multipartFile
    ) throws IOException {
        ApiResponse<TinNhanResponse> apiResponse = tinNhanService.createMessage(nguoiNhanId, tinNhanCreateRequest, multipartFile);
        return new ResponseEntity<>(apiResponse, HttpStatus.CREATED);
    }

    // DELETE: /tinnhan/{id}
    // Xoá tin nhắn dựa vào tinnhan_id
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMessageById(@PathVariable("id") Integer tinNhanId) {
        tinNhanService.deleteMessageById(tinNhanId);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT); // Hoặc HttpStatus.OK nếu muốn trả về body
    }
}
