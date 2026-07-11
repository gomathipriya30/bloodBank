package com.bloodbank.dto;

import jakarta.validation.constraints.NotBlank;

public class StatusUpdateRequest {
    @NotBlank
    private String status; // PENDING, FULFILLED, REJECTED

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
