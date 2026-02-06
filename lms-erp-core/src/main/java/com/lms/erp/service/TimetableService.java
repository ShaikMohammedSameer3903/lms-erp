package com.lms.erp.service;

import com.lms.erp.model.TimetableEntry;
import com.lms.erp.repository.TimetableRepository;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;

    public TimetableEntry save(TimetableEntry entry) {
        return timetableRepository.save(entry);
    }

    public TimetableDto saveDto(TimetableEntry entry) {
        return TimetableDto.from(timetableRepository.save(entry));
    }

    public Optional<TimetableEntry> findById(Long id) {
        return timetableRepository.findById(id);
    }

    public List<TimetableEntry> bySemester(String semester) {
        return timetableRepository.findBySemesterOrderByDayAscStartTimeAsc(semester);
    }

    @Transactional(readOnly = true)
    public List<TimetableDto> bySemesterDtos(String semester) {
        return timetableRepository.findBySemesterOrderByDayAscStartTimeAsc(semester).stream()
                .map(TimetableDto::from)
                .toList();
    }

    public List<TimetableEntry> byFaculty(Long facultyId) {
        return timetableRepository.findByFaculty_IdOrderByDayAscStartTimeAsc(facultyId);
    }

    @Transactional(readOnly = true)
    public List<TimetableDto> byFacultyDtos(Long facultyId) {
        return timetableRepository.findByFaculty_IdOrderByDayAscStartTimeAsc(facultyId).stream()
                .map(TimetableDto::from)
                .toList();
    }

    public record TimetableDto(
            Long id,
            String semester,
            String day,
            LocalTime startTime,
            LocalTime endTime,
            Long courseId,
            String courseName,
            Long facultyId,
            String facultyName,
            String room
    ) {
        public static TimetableDto from(TimetableEntry e) {
            return new TimetableDto(
                    e.getId(),
                    e.getSemester(),
                    e.getDay(),
                    e.getStartTime(),
                    e.getEndTime(),
                    e.getCourse() == null ? null : e.getCourse().getId(),
                    e.getCourse() == null ? null : e.getCourse().getCourseName(),
                    e.getFaculty() == null ? null : e.getFaculty().getId(),
                    e.getFaculty() == null ? null : e.getFaculty().getName(),
                    e.getRoom()
            );
        }
    }
}
