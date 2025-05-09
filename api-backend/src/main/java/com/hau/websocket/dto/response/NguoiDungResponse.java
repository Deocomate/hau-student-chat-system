package com.hau.websocket.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude; // Thêm import
import com.hau.websocket.entity.LoaiNguoiDung;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp; // Thêm import

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL) // Chỉ bao gồm các trường không null trong JSON response
public class NguoiDungResponse {
    private Integer id;
    private String maDangNhap; // Thêm từ NguoiDung entity
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String diaChi;
    private String anhDaiDien;
    private LoaiNguoiDung loaiTaiKhoan; // Thêm từ NguoiDung entity
    private boolean trangThai; // Thêm từ NguoiDung entity
    private Timestamp ngayTao; // Thêm từ NguoiDung entity
    private Timestamp ngayCapNhat; // Thêm từ NguoiDung entity

    // Thông tin mở rộng tùy theo loại tài khoản
    private SinhVienResponse thongTinSinhVien;
    private CanBoPhongBanResponse thongTinCanBoPhongBan;
    // Không cần thông tin cán bộ lớp vì không có entity CanBoLop riêng,
    // thông tin cán bộ lớp sẽ nằm trong NguoiDung với LoaiTaiKhoan.can_bo_lop
}
