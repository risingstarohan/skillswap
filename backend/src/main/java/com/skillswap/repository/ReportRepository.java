package com.skillswap.repository;

import com.skillswap.entity.Report;
import com.skillswap.entity.ReportStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    @EntityGraph(attributePaths = {"reporter", "reporter.profile", "reported", "reported.profile"})
    List<Report> findAllByOrderByCreatedAtDescIdDesc();

    long countByStatus(ReportStatus status);
}
