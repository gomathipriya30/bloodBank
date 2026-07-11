package com.bloodbank.dto;

public class EligibilityUpdateRequest {
    private boolean eligible;
    public boolean isEligible() { return eligible; }
    public void setEligible(boolean eligible) { this.eligible = eligible; }
}
