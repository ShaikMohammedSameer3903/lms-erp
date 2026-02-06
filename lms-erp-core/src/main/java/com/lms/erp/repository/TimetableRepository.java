package com.lms.erp.repository;

import com.lms.erp.model.TimetableEntry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TimetableRepository extends JpaRepository<TimetableEntry, Long> {

    List<TimetableEntry> findBySemesterOrderByDayAscStartTimeAsc(String semester);

    List<TimetableEntry> findByFaculty_IdOrderByDayAscStartTimeAsc(Long facultyId);
}
