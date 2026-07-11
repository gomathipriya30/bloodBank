package com.bloodbank.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "blood_requests")
public class BloodRequest {

    @Id
    private String id;

    private String patientName;
    private String bloodType;
    private int units;
    private Urgency urgency = Urgency.ROUTINE;
    private String hospitalWard;
    private String notes;
    private Status status = Status.PENDING;

    /** Name of the requesting staff/doctor or donor account. */
    private String requestedBy;
    private String requestedById;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public enum Urgency { ROUTINE, URGENT, CRITICAL }
    public enum Status { PENDING, FULFILLED, REJECTED }

    public BloodRequest() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getBloodType() { return bloodType; }
    public void setBloodType(String bloodType) { this.bloodType = bloodType; }

    public int getUnits() { return units; }
    public void setUnits(int units) { this.units = units; }

    public Urgency getUrgency() { return urgency; }
    public void setUrgency(Urgency urgency) { this.urgency = urgency; }

    public String getHospitalWard() { return hospitalWard; }
    public void setHospitalWard(String hospitalWard) { this.hospitalWard = hospitalWard; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public String getRequestedBy() { return requestedBy; }
    public void setRequestedBy(String requestedBy) { this.requestedBy = requestedBy; }

    public String getRequestedById() { return requestedById; }
    public void setRequestedById(String requestedById) { this.requestedById = requestedById; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
