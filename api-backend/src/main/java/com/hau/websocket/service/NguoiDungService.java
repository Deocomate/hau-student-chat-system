package com.hau.websocket.service;

import com.hau.websocket.dto.request.ChangePasswordRequest;
import com.hau.websocket.dto.request.NguoiDungCreateRequest;
import com.hau.websocket.dto.request.NguoiDungUpdateRequest;
import com.hau.websocket.dto.response.ApiResponse;
import com.hau.websocket.dto.response.CanBoPhongBanResponse; // Thêm import
import com.hau.websocket.dto.response.NguoiDungResponse;
import com.hau.websocket.dto.response.PageResponse;
import com.hau.websocket.dto.response.SinhVienResponse; // Thêm import
import com.hau.websocket.entity.CanBoPhongBan; // Thêm import
import com.hau.websocket.entity.LoaiNguoiDung; // Thêm import
import com.hau.websocket.entity.NguoiDung;
import com.hau.websocket.entity.SinhVien; // Thêm import
import com.hau.websocket.exception.AppException;
import com.hau.websocket.mapper.CanBoPhongBanMapper; // Thêm import
import com.hau.websocket.mapper.NguoiDungMapper;
import com.hau.websocket.mapper.SinhVienMapper; // Thêm import
import com.hau.websocket.repository.CanBoPhongBanRepository; // Thêm import
import com.hau.websocket.repository.NguoiDungRepository;
import com.hau.websocket.repository.SinhVienRepository; // Thêm import
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional; // Thêm import

@Service
@RequiredArgsConstructor
@Slf4j
public class NguoiDungService {
    private final NguoiDungRepository nguoiDungRepository;
    private final NguoiDungMapper nguoiDungMapper;
    private final PasswordEncoder passwordEncoder;
    private final FileService fileService;
    private final SinhVienRepository sinhVienRepository; // Inject SinhVienRepository
    private final SinhVienMapper sinhVienMapper; // Inject SinhVienMapper
    private final CanBoPhongBanRepository canBoPhongBanRepository; // Inject CanBoPhongBanRepository
    private final CanBoPhongBanMapper canBoPhongBanMapper; // Inject CanBoPhongBanMapper


    @Value("${app.file.download-prefix}")
    private String fileDownloadPrefix;

    public ApiResponse<NguoiDungResponse> createUser(NguoiDungCreateRequest nguoiDungCreateRequest) {
        NguoiDung nguoiDung = nguoiDungMapper.toNguoiDung(nguoiDungCreateRequest);
        nguoiDung.setMatKhau(passwordEncoder.encode(nguoiDungCreateRequest.getMatKhau()));
        try {
            nguoiDungRepository.save(nguoiDung);

            return ApiResponse.<NguoiDungResponse>builder()
                    .status(HttpStatus.CREATED.value())
                    .message("Tạo người dùng thành công")
                    .result(null) // Không trả về user mới tạo để bảo mật, hoặc có thể trả về nếu cần
                    .timestamp(LocalDateTime.now())
                    .build();
        } catch (DataIntegrityViolationException ex) {
            // Kiểm tra xem lỗi có phải do email hoặc mã đăng nhập đã tồn tại không
            if (ex.getMessage() != null && ex.getMessage().contains("nguoi_dung_email_key")) {
                throw new AppException(HttpStatus.BAD_REQUEST, "Email đã tồn tại.", ex);
            } else if (ex.getMessage() != null && ex.getMessage().contains("nguoi_dung_ma_dang_nhap_key")) {
                throw new AppException(HttpStatus.BAD_REQUEST, "Mã đăng nhập đã tồn tại.", ex);
            }
            throw new AppException(HttpStatus.BAD_REQUEST, "Tài khoản đã tồn tại hoặc vi phạm ràng buộc dữ liệu.", ex);
        }
    }

    public ApiResponse<PageResponse<NguoiDungResponse>> getAllUsers(int page, int size) {
        Sort sort = Sort.by("ngayTao").descending();

        Pageable pageable = PageRequest.of(page - 1, size, sort);
        Page<NguoiDung> userPage = nguoiDungRepository.findAll(pageable);

        List<NguoiDungResponse> userResponseList = userPage.map(user -> {
            NguoiDungResponse res = nguoiDungMapper.toNguoiDungResponse(user);
            if (user.getAnhDaiDien() != null && !user.getAnhDaiDien().isEmpty()) {
                res.setAnhDaiDien(fileDownloadPrefix + user.getAnhDaiDien());
            }
            return res;
        }).toList();

        return ApiResponse.<PageResponse<NguoiDungResponse>>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy danh sách user thành công")
                .result(PageResponse.<NguoiDungResponse>builder()
                        .currentPage(page)
                        .totalPages(userPage.getTotalPages())
                        .totalElements(userPage.getTotalElements())
                        .pageSize(userPage.getSize())
                        .data(userResponseList)
                        .build())
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<NguoiDungResponse> myInfo() {
        var context = SecurityContextHolder.getContext();
        String idStr = context.getAuthentication().getName();
        Integer id;
        try {
            id = Integer.valueOf(idStr);
        } catch (NumberFormatException e) {
            log.error("ID người dùng không hợp lệ từ SecurityContext: {}", idStr, e);
            throw new AppException(HttpStatus.UNAUTHORIZED, "Thông tin xác thực không hợp lệ.", null);
        }

        NguoiDung user = findUserById(id);
        NguoiDungResponse userResponse = nguoiDungMapper.toNguoiDungResponse(user);

        // Thêm tiền tố cho ảnh đại diện
        if (user.getAnhDaiDien() != null && !user.getAnhDaiDien().isEmpty()) {
            userResponse.setAnhDaiDien(fileDownloadPrefix + user.getAnhDaiDien());
        }


        // Lấy thông tin liên kết dựa trên loaiTaiKhoan
        if (user.getLoaiTaiKhoan() == LoaiNguoiDung.sinh_vien) {
            Optional<SinhVien> sinhVienOpt = sinhVienRepository.findByNguoiDungId(user.getId());
            sinhVienOpt.ifPresent(sinhVien -> userResponse.setThongTinSinhVien(sinhVienMapper.toSinhVienResponse(sinhVien)));
        } else if (user.getLoaiTaiKhoan() == LoaiNguoiDung.can_bo_phong_ban) {
            // Giả sử CanBoPhongBan có quan hệ OneToOne với NguoiDung và có trường nguoiDung là NguoiDung object
            // Cần tạo phương thức findByNguoiDung_Id trong CanBoPhongBanRepository
            Optional<CanBoPhongBan> canBoOpt = canBoPhongBanRepository.findByNguoiDung_Id(user.getId());
            canBoOpt.ifPresent(canBo -> {
                CanBoPhongBanResponse cbpbRes = canBoPhongBanMapper.toCanBoPhongBanResponse(canBo);
                // Đảm bảo thông tin NguoiDung trong CanBoPhongBanResponse cũng được cập nhật ảnh đại diện
                if (cbpbRes.getNguoiDung() != null && cbpbRes.getNguoiDung().getAnhDaiDien() != null && !cbpbRes.getNguoiDung().getAnhDaiDien().isEmpty()) {
                    if (!cbpbRes.getNguoiDung().getAnhDaiDien().startsWith(fileDownloadPrefix) && !cbpbRes.getNguoiDung().getAnhDaiDien().startsWith("http")) {
                        cbpbRes.getNguoiDung().setAnhDaiDien(fileDownloadPrefix + cbpbRes.getNguoiDung().getAnhDaiDien());
                    }
                }
                userResponse.setThongTinCanBoPhongBan(cbpbRes);
            });
        }
        // Không cần xử lý cho can_bo_lop vì không có entity riêng

        return ApiResponse.<NguoiDungResponse>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy thông tin thành công")
                .result(userResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }


    public ApiResponse<NguoiDungResponse> updateUserProfileImage(MultipartFile profileImage) throws IOException {
        if (profileImage == null || profileImage.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ảnh để tải lên", null);
        }
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        NguoiDung user = findUserById(Integer.valueOf(authentication.getName()));

        var fileResponse = fileService.uploadFile(profileImage);
        user.setAnhDaiDien(fileResponse.getUrl()); // Chỉ lưu tên file (URL tương đối)
        nguoiDungRepository.save(user);
        return ApiResponse.<NguoiDungResponse>builder()
                .status(HttpStatus.OK.value())
                .message("Cập nhật ảnh đại diện thành công")
                .result(null)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<NguoiDungResponse> updateUser(NguoiDungUpdateRequest userUpdateRequest) {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        Integer id = Integer.valueOf(authentication.getName());
        NguoiDung user = findUserById(id);
        
        // Use the mapper with null value property mapping strategy set to IGNORE
        nguoiDungMapper.toNguoiDungUpdateRequest(user, userUpdateRequest);
        
        // Only update password if provided and not empty
        if (userUpdateRequest.getMatKhau() != null && !userUpdateRequest.getMatKhau().isEmpty()) {
            user.setMatKhau(passwordEncoder.encode(userUpdateRequest.getMatKhau()));
        }

        try {
            nguoiDungRepository.save(user);
        } catch (DataIntegrityViolationException ex) {
            if (ex.getMessage() != null && ex.getMessage().contains("nguoi_dung_email_key")) {
                throw new AppException(HttpStatus.BAD_REQUEST, "Email đã tồn tại.", ex);
            }
            throw new AppException(HttpStatus.BAD_REQUEST, "Lỗi cập nhật thông tin người dùng.", ex);
        }
        return ApiResponse.<NguoiDungResponse>builder()
                .status(HttpStatus.OK.value())
                .message("Cập nhật thông tin user thành công")
                .result(null)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<NguoiDungResponse> changePassword(ChangePasswordRequest changePasswordRequest) {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        Integer id = Integer.valueOf(authentication.getName());
        NguoiDung user = findUserById(id);
        if (!passwordEncoder.matches(changePasswordRequest.getMatKhauCu(), user.getMatKhau())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Mật khẩu cũ không đúng", null);
        }

        user.setMatKhau(passwordEncoder.encode(changePasswordRequest.getMatKhauMoi()));
        nguoiDungRepository.save(user);
        return ApiResponse.<NguoiDungResponse>builder()
                .status(HttpStatus.OK.value())
                .message("Đổi mật khẩu thành công")
                .result(null)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public ApiResponse<NguoiDungResponse> findUserByEmail(String email) {
        NguoiDung user = nguoiDungRepository
                .findByEmail(email)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng có email: " + email, null));

        NguoiDungResponse userResponse = nguoiDungMapper.toNguoiDungResponse(user);

        // Thêm tiền tố cho ảnh đại diện
        if (user.getAnhDaiDien() != null && !user.getAnhDaiDien().isEmpty()) {
            userResponse.setAnhDaiDien(fileDownloadPrefix + user.getAnhDaiDien());
        }

        // Lấy thông tin liên kết dựa trên loaiTaiKhoan
        if (user.getLoaiTaiKhoan() == LoaiNguoiDung.sinh_vien) {
            Optional<SinhVien> sinhVienOpt = sinhVienRepository.findByNguoiDungId(user.getId());
            sinhVienOpt.ifPresent(sinhVien -> userResponse.setThongTinSinhVien(sinhVienMapper.toSinhVienResponse(sinhVien)));
        } else if (user.getLoaiTaiKhoan() == LoaiNguoiDung.can_bo_phong_ban) {
            Optional<CanBoPhongBan> canBoOpt = canBoPhongBanRepository.findByNguoiDung_Id(user.getId());
            canBoOpt.ifPresent(canBo -> {
                CanBoPhongBanResponse cbpbRes = canBoPhongBanMapper.toCanBoPhongBanResponse(canBo);
                // Đảm bảo thông tin NguoiDung trong CanBoPhongBanResponse cũng được cập nhật ảnh đại diện
                if (cbpbRes.getNguoiDung() != null && cbpbRes.getNguoiDung().getAnhDaiDien() != null && !cbpbRes.getNguoiDung().getAnhDaiDien().isEmpty()) {
                    if (!cbpbRes.getNguoiDung().getAnhDaiDien().startsWith(fileDownloadPrefix) && !cbpbRes.getNguoiDung().getAnhDaiDien().startsWith("http")) {
                        cbpbRes.getNguoiDung().setAnhDaiDien(fileDownloadPrefix + cbpbRes.getNguoiDung().getAnhDaiDien());
                    }
                }
                userResponse.setThongTinCanBoPhongBan(cbpbRes);
            });
        }

        return ApiResponse.<NguoiDungResponse>builder()
                .status(HttpStatus.OK.value())
                .message("Lấy thông tin người dùng thành công")
                .result(userResponse)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public NguoiDung findUserById(Integer id) {
        return nguoiDungRepository
                .findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng có id: " + id, null));
    }
}
