package com.hau.websocket.service;

import com.hau.websocket.dto.response.ApiResponse;
import com.hau.websocket.dto.response.LopHocResponse;
import com.hau.websocket.dto.response.PageResponse;
import com.hau.websocket.entity.LoaiNguoiDung; // Thêm import
import com.hau.websocket.entity.LopHoc;
import com.hau.websocket.entity.NguoiDung; // Thêm import
import com.hau.websocket.entity.SinhVien; // Thêm import
import com.hau.websocket.exception.AppException;
import com.hau.websocket.mapper.LopHocMapper;
import com.hau.websocket.repository.LopHocRepository;
import com.hau.websocket.repository.NguoiDungRepository; // Thêm import
import com.hau.websocket.repository.SinhVienRepository; // Thêm import
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder; // Thêm import
import org.springframework.stereotype.Service;

import jakarta.persistence.criteria.Predicate;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections; // Thêm import
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class LopHocService {
    private final LopHocRepository lopHocRepository;
    private final LopHocMapper lopHocMapper;
    private final NguoiDungRepository nguoiDungRepository; // Injec NguoiDungRepository
    private final SinhVienRepository sinhVienRepository; // Inject SinhVienRepository

    public ApiResponse<PageResponse<LopHocResponse>> getAll(
            int page,
            int size,
            String maLop,
            String tenLop,
            String nienKhoa,
            Integer nganhId
    ) {
        int adjustedPage = Math.max(0, page - 1);

        Sort sort = Sort.by("ngayTao").descending();
        Pageable pageable = PageRequest.of(adjustedPage, size, sort);

        Specification<LopHoc> spec = buildSpecification(
                maLop,
                tenLop,
                nienKhoa,
                nganhId
        );

        Page<LopHoc> lopHocPage = lopHocRepository.findAll(spec, pageable);

        List<LopHocResponse> lopHocResponses = lopHocPage.map(lopHocMapper::toLopHocResponse).toList();

        return ApiResponse.<PageResponse<LopHocResponse>>builder()
                .status(200)
                .message("Lấy danh sách lớp học thành công")
                .result(PageResponse.<LopHocResponse>builder()
                        .currentPage(page)
                        .totalPages(lopHocPage.getTotalPages())
                        .totalElements(lopHocPage.getTotalElements())
                        .pageSize(lopHocPage.getSize())
                        .data(lopHocResponses)
                        .build())
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<LopHocResponse> getOne(Integer id) {
        LopHoc lopHoc = lopHocRepository.findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Lớp học không tồn tại", null));

        LopHocResponse lopHocResponse = lopHocMapper.toLopHocResponse(lopHoc);

        return ApiResponse.<LopHocResponse>builder()
                .status(200)
                .message("Lấy thông tin lớp học thành công")
                .result(lopHocResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Lấy thông tin lớp học của sinh viên đang đăng nhập.
     *
     * @return ApiResponse chứa thông tin lớp học hoặc thông báo lỗi.
     */
    public ApiResponse<LopHocResponse> getLopHocCuaSinhVien() {
        // Lấy ID người dùng đang đăng nhập từ SecurityContext
        String currentNguoiDungIdStr = SecurityContextHolder.getContext().getAuthentication().getName();
        Integer currentNguoiDungId;
        try {
            currentNguoiDungId = Integer.valueOf(currentNguoiDungIdStr);
        } catch (NumberFormatException e) {
            log.error("ID người dùng không hợp lệ từ SecurityContext: {}", currentNguoiDungIdStr, e);
            throw new AppException(HttpStatus.UNAUTHORIZED, "Thông tin xác thực không hợp lệ.", null);
        }

        // Lấy thông tin người dùng
        NguoiDung nguoiDung = nguoiDungRepository.findById(currentNguoiDungId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Người dùng không tồn tại.", null));

        // Kiểm tra xem người dùng có phải là sinh viên không
        if (nguoiDung.getLoaiTaiKhoan() != LoaiNguoiDung.sinh_vien) {
            return ApiResponse.<LopHocResponse>builder()
                    .status(HttpStatus.FORBIDDEN.value())
                    .message("Không có quyền truy cập vì không phải sinh viên.")
                    .result(null) // Trả về null hoặc một LopHocResponse rỗng nếu cần
                    .timestamp(LocalDateTime.now())
                    .build();
        }

        // Lấy thông tin sinh viên từ nguoiDungId
        SinhVien sinhVien = sinhVienRepository.findByNguoiDungId(currentNguoiDungId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy thông tin sinh viên tương ứng với người dùng này.", null));

        // Kiểm tra sinh viên đã có lớp học chưa
        if (sinhVien.getLopHocId() == null) {
            return ApiResponse.<LopHocResponse>builder()
                    .status(HttpStatus.OK.value()) // Hoặc NOT_FOUND tùy theo logic mong muốn
                    .message("Sinh viên này chưa được gán vào lớp học nào.")
                    .result(null)
                    .timestamp(LocalDateTime.now())
                    .build();
        }

        // Lấy thông tin lớp học từ lopHocId của sinh viên
        LopHoc lopHoc = lopHocRepository.findById(sinhVien.getLopHocId())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Lớp học của sinh viên không tồn tại.", null));

        LopHocResponse lopHocResponse = lopHocMapper.toLopHocResponse(lopHoc);

        return ApiResponse.<LopHocResponse>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy thông tin lớp học của sinh viên thành công.")
                .result(lopHocResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }


    private Specification<LopHoc> buildSpecification(
            String maLop,
            String tenLop,
            String nienKhoa,
            Integer nganhId) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            Optional.ofNullable(maLop)
                    .filter(s -> !s.trim().isEmpty())
                    .ifPresent(ma -> predicates.add(cb.like(cb.lower(root.get("maLop")), "%" + ma.toLowerCase() + "%")));

            Optional.ofNullable(tenLop)
                    .filter(s -> !s.trim().isEmpty())
                    .ifPresent(ten -> predicates.add(cb.like(cb.lower(root.get("tenLop")), "%" + ten.toLowerCase() + "%")));

            Optional.ofNullable(nienKhoa)
                    .filter(s -> !s.trim().isEmpty())
                    .ifPresent(nien -> predicates.add(cb.like(cb.lower(root.get("nienKhoa")), "%" + nien.toLowerCase() + "%")));

            Optional.ofNullable(nganhId)
                    .ifPresent(id -> predicates.add(cb.equal(root.get("nganh").get("id"), id))); // Sửa lại join với Nganh entity

            if (predicates.isEmpty()) {
                return null;
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
