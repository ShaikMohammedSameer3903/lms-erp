package com.lms.erp.dto.attendance;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AttendancePercentageResponse {

    private Long courseId;
    private Long studentId;
    private long totalClasses;
    private long presentClasses;
    private double percentage;
}
