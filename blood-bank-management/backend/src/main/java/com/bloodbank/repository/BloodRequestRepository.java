package com.bloodbank.repository;

import com.bloodbank.model.BloodRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BloodRequestRepository extends MongoRepository<BloodRequest, String> {
    List<BloodRequest> findByStatus(BloodRequest.Status status);
}
