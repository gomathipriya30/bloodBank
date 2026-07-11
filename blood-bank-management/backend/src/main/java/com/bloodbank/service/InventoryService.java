package com.bloodbank.service;

import com.bloodbank.model.BloodInventory;
import com.bloodbank.repository.BloodInventoryRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class InventoryService {

    private static final List<String> BLOOD_TYPES = List.of(
            "A+","A-","B+","B-","AB+","AB-","O+","O-"
    );

    private final BloodInventoryRepository inventoryRepository;

    public InventoryService(BloodInventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    /** Make sure every blood type has a row so the UI always has 8 vials to show. */
    @PostConstruct
    public void seedTypes(){
        for (String type : BLOOD_TYPES){
            inventoryRepository.findByBloodType(type)
                    .orElseGet(() -> inventoryRepository.save(new BloodInventory(type, 0)));
        }
    }

    public List<BloodInventory> getAll(){
        return inventoryRepository.findAll();
    }

    public BloodInventory adjust(String bloodType, int unitsDelta){
        if (!BLOOD_TYPES.contains(bloodType)){
            throw new IllegalArgumentException("Unknown blood type: " + bloodType);
        }
        BloodInventory inventory = inventoryRepository.findByBloodType(bloodType)
                .orElseGet(() -> new BloodInventory(bloodType, 0));

        int newTotal = inventory.getUnits() + unitsDelta;
        if (newTotal < 0){
            throw new IllegalStateException("Not enough units in stock to complete this action.");
        }
        inventory.setUnits(newTotal);
        inventory.setUpdatedAt(Instant.now());
        return inventoryRepository.save(inventory);
    }

    /** Used internally when a blood request is fulfilled. Returns false if stock is insufficient. */
    public boolean tryDeduct(String bloodType, int units){
        BloodInventory inventory = inventoryRepository.findByBloodType(bloodType).orElse(null);
        if (inventory == null || inventory.getUnits() < units) return false;
        inventory.setUnits(inventory.getUnits() - units);
        inventory.setUpdatedAt(Instant.now());
        inventoryRepository.save(inventory);
        return true;
    }
}
