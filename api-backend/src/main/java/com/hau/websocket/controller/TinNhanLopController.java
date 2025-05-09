/* ===== TinNhanLopController.java (Sửa đổi) ===== */
package com.hau.websocket.controller;

import com.hau.websocket.dto.request.TinNhanLopCreateRequest;
import com.hau.websocket.dto.response.ApiResponse;
import com.hau.websocket.dto.response.PageResponse;
import com.hau.websocket.dto.response.TinNhanLopResponse;
import com.hau.websocket.service.TinNhanLopService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/tinnhanlop")
public class TinNhanLopController {
    private final TinNhanLopService tinNhanLopService;

    // GET http://localhost:8080/tinnhanlop (Giữ nguyên)
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<TinNhanLopResponse>>> getTinNhanLopForCurrentUser(
            @RequestParam(required = false, defaultValue = "1") int pageIndex,
            @RequestParam(required = false, defaultValue = "10") int pageSize
    ) {
        ApiResponse<PageResponse<TinNhanLopResponse>> apiResponse = tinNhanLopService.getTinNhanLopForCurrentUser(pageIndex, pageSize);
        return new ResponseEntity<>(apiResponse, HttpStatus.OK);
    }

    // POST http://localhost:8080/tinnhanlop
    @PostMapping
    public ResponseEntity<ApiResponse<TinNhanLopResponse>> createTinNhanLop(
            // Bỏ @PathVariable("lop_hoc_id") Integer lopHocId,
            @RequestPart("tinNhan") TinNhanLopCreateRequest tinNhanLopCreateRequest,
            @RequestPart(value = "file", required = false) MultipartFile multipartFile
    ) throws IOException {
        // Không truyền lopHocId vào service nữa
        ApiResponse<TinNhanLopResponse> apiResponse = tinNhanLopService.createTinNhanLop(tinNhanLopCreateRequest, multipartFile);
        return new ResponseEntity<>(apiResponse, HttpStatus.CREATED);
    }

    // DELETE http://localhost:8080/tinnhanlop/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTinNhanLop(@PathVariable("id") Integer tinNhanLopId) {
        tinNhanLopService.deleteTinNhanLop(tinNhanLopId);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}