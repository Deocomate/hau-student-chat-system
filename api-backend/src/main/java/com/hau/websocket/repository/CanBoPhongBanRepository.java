package com.hau.websocket.repository;

import com.hau.websocket.entity.CanBoPhongBan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import javax.swing.text.html.Option;
import java.util.Optional;

@Repository
public interface CanBoPhongBanRepository extends JpaRepository<CanBoPhongBan, Integer>, JpaSpecificationExecutor<CanBoPhongBan> {
    Optional<CanBoPhongBan> findByNguoiDung_Id(Integer nguoiDungId);
}
