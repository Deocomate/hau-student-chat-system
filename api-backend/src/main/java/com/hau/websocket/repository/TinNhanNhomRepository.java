package com.hau.websocket.repository;

import com.hau.websocket.entity.TinNhanNhom;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional; // Import Optional

@Repository
public interface TinNhanNhomRepository extends JpaRepository<TinNhanNhom, Integer> {
    Page<TinNhanNhom> findByNhomId(Pageable pageable, Integer nhomId);
    Optional<TinNhanNhom> findFirstByNhomIdOrderByThoiGianGuiDesc(Integer nhomId); // Thêm phương thức này

    @Transactional
    void deleteByNhomId(Integer nhomId);
}