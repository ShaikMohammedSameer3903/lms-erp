package com.lms.erp.dto.course;

import jakarta.validation.constraints.NotBlank;

public class CreateCourseResourceRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String url;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }
}
