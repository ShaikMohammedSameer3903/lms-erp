package com.lms.erp.dto.attendance;

import com.lms.erp.model.enums.AttendanceStatus;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MarkAttendanceRequest {

    @NotNull
    private LocalDate date;

    @NotNull
    private List<Item> items;

    @Getter
    @Setter
    public static class Item {
        @NotNull
        private Long studentId;

        @NotNull
        private AttendanceStatus status;
    }
}
