package com.hau.websocket.repository;

import com.hau.websocket.entity.TinNhan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface TinNhanRepository extends JpaRepository<TinNhan, Integer> {
    Page<TinNhan> findTinNhanByCuocTroChuyenId(Pageable pageable, String maCuocTroChuyenId);

    @Transactional
    void deleteByCuocTroChuyenId(String cuocTroChuyenId);

    // Lấy tin nhắn cuối cùng của một cuộc trò chuyện
    Optional<TinNhan> findFirstByCuocTroChuyenIdOrderByThoiGianGuiDesc(String cuocTroChuyenId);

    // Lấy danh sách các cuocTroChuyenId mà người dùng tham gia (là người gửi hoặc người nhận)
    // Sắp xếp theo thời gian gửi mới nhất của mỗi cuộc trò chuyện
    @Query("SELECT DISTINCT t.cuocTroChuyenId FROM TinNhan t WHERE t.nguoiGuiId = :userId OR t.nguoiNhanId = :userId ORDER BY t.thoiGianGui DESC")
    List<String> findDistinctCuocTroChuyenIdsByUserId(@Param("userId") Integer userId);

    // Lấy tất cả tin nhắn mà người dùng là người gửi hoặc người nhận
    @Query("SELECT t FROM TinNhan t WHERE t.nguoiGuiId = :userId OR t.nguoiNhanId = :userId")
    List<TinNhan> findAllByNguoiGuiIdOrNguoiNhanId(@Param("userId") Integer userId);

    Page<TinNhan> findByCuocTroChuyenIdOrderByThoiGianGuiDesc(String cuocTroChuyenId, Pageable pageable);
}
