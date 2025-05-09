package com.hau.websocket.repository;

import com.hau.websocket.entity.SinhVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SinhVienRepository extends JpaRepository<SinhVien, Integer>, JpaSpecificationExecutor<SinhVien> {
    Optional<SinhVien> findByNguoiDungId(Integer nguoiDungId);
    // Hoặc nếu bạn đã có phương thức tương tự
}