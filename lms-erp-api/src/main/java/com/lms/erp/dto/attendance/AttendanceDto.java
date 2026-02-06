package com.lms.erp.dto.attendance;

import com.lms.erp.model.enums.AttendanceStatus;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AttendanceDto {

    private Long studentId;
    private Long courseId;
    private LocalDate date;
    private AttendanceStatus status;
}
