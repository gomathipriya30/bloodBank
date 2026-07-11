package com.bloodbank.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "inventory")
public class BloodInventory {

    @Id
    private String id;

    @Indexed(unique = true)
    private String bloodType;

    private int units = 0;

    private Instant updatedAt = Instant.now();

    public BloodInventory() {}

    public BloodInventory(String bloodType, int units) {
        this.bloodType = bloodType;
        this.units = units;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getBloodType() { return bloodType; }
    public void setBloodType(String bloodType) { this.bloodType = bloodType; }

    public int getUnits() { return units; }
    public void setUnits(int units) { this.units = units; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
