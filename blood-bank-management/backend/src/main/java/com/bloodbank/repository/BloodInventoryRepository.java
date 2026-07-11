package com.bloodbank.repository;

import com.bloodbank.model.BloodInventory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface BloodInventoryRepository extends MongoRepository<BloodInventory, String> {
    Optional<BloodInventory> findByBloodType(String bloodType);
}
