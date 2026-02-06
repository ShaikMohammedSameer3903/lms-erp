package com.lms.erp.dto.timetable;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpsertTimetableRequest {

    @NotBlank
    private String semester;

    @NotBlank
    private String day;

    @NotNull
    private LocalTime startTime;

    @NotNull
    private LocalTime endTime;

    @NotNull
    private Long courseId;

    @NotNull
    private Long facultyId;

    private String room;
}
