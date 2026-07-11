package com.bloodbank.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class BloodRequestDto {

    @NotBlank
    private String patientName;

    @NotBlank
    private String bloodType;

    @Min(1)
    private int units;

    private String urgency = "ROUTINE";
    private String hospitalWard;
    private String notes;

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getBloodType() { return bloodType; }
    public void setBloodType(String bloodType) { this.bloodType = bloodType; }

    public int getUnits() { return units; }
    public void setUnits(int units) { this.units = units; }

    public String getUrgency() { return urgency; }
    public void setUrgency(String urgency) { this.urgency = urgency; }

    public String getHospitalWard() { return hospitalWard; }
    public void setHospitalWard(String hospitalWard) { this.hospitalWard = hospitalWard; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
