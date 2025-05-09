package com.hau.websocket.controller;

import com.hau.websocket.dto.request.TinNhanNhomCreateRequest;
import com.hau.websocket.dto.response.ApiResponse;
import com.hau.websocket.dto.response.GroupConversationResponse;
import com.hau.websocket.dto.response.PageResponse;
import com.hau.websocket.dto.response.TinNhanNhomResponse;
import com.hau.websocket.service.TinNhanNhomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/tinnhannhom") // Thay đổi base path
public class TinNhanNhomController {
    private final TinNhanNhomService tinNhanNhomService;

    // GET http://localhost:8080/tinnhannhom
    @GetMapping
    public ResponseEntity<ApiResponse<List<GroupConversationResponse>>> getGroupConversationsForCurrentUser() {
        ApiResponse<List<GroupConversationResponse>> apiResponse = tinNhanNhomService.getGroupConversationsForCurrentUser();
        return new ResponseEntity<>(apiResponse, HttpStatus.OK);
    }

    // GET http://localhost:8080/tinnhannhom/{nhom_id}
    @GetMapping("/{nhom_id}")
    public ResponseEntity<ApiResponse<PageResponse<TinNhanNhomResponse>>> getAllTinNhanNhomByNhomId(
            @PathVariable("nhom_id") Integer nhomId,
            @RequestParam(required = false, defaultValue = "1") int pageIndex,
            @RequestParam(required = false, defaultValue = "10") int pageSize
    ) {
        ApiResponse<PageResponse<TinNhanNhomResponse>> apiResponse = tinNhanNhomService.getTinNhanNhomByNhomId(pageIndex, pageSize, nhomId);
        return new ResponseEntity<>(apiResponse, HttpStatus.OK);
    }

    // POST http://localhost:8080/tinnhannhom/{nhom_id}
    @PostMapping("/{nhom_id}")
    public ResponseEntity<ApiResponse<TinNhanNhomResponse>> createTinNhanNhom(
            @PathVariable("nhom_id") Integer nhomId,
            @RequestPart("tinNhan") TinNhanNhomCreateRequest tinNhanNhomCreateRequest, // Chỉ còn noiDung
            @RequestPart(value = "file", required = false) MultipartFile multipartFile
    ) throws IOException {
        ApiResponse<TinNhanNhomResponse> apiResponse = tinNhanNhomService.createTinNhanNhom(nhomId, tinNhanNhomCreateRequest, multipartFile);
        return new ResponseEntity<>(apiResponse, HttpStatus.CREATED);
    }

    // DELETE http://localhost:8080/tinnhannhom/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTinNhanNhom(@PathVariable("id") Integer tinNhanNhomId) {
        tinNhanNhomService.deleteTinNhanNhom(tinNhanNhomId);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}