package com.bloodbank.service;

import com.bloodbank.model.BloodInventory;
import com.bloodbank.model.BloodRequest;
import com.bloodbank.repository.BloodInventoryRepository;
import com.bloodbank.repository.BloodRequestRepository;
import com.bloodbank.repository.DonorRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final DonorRepository donorRepository;
    private final BloodInventoryRepository inventoryRepository;
    private final BloodRequestRepository requestRepository;

    public DashboardService(DonorRepository donorRepository,
                             BloodInventoryRepository inventoryRepository,
                             BloodRequestRepository requestRepository) {
        this.donorRepository = donorRepository;
        this.inventoryRepository = inventoryRepository;
        this.requestRepository = requestRepository;
    }

    public Map<String, Object> getSummary(){
        long totalDonors = donorRepository.count();

        int totalUnits = inventoryRepository.findAll().stream()
                .mapToInt(BloodInventory::getUnits)
                .sum();

        long pendingRequests = requestRepository.findByStatus(BloodRequest.Status.PENDING).size();

        Instant thirtyDaysAgo = Instant.now().minus(30, ChronoUnit.DAYS);
        long fulfilledThisMonth = requestRepository.findByStatus(BloodRequest.Status.FULFILLED).stream()
                .filter(r -> r.getUpdatedAt() != null && r.getUpdatedAt().isAfter(thirtyDaysAgo))
                .count();

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalDonors", totalDonors);
        summary.put("totalUnits", totalUnits);
        summary.put("pendingRequests", pendingRequests);
        summary.put("fulfilledThisMonth", fulfilledThisMonth);
        return summary;
    }
}
