package com.bloodbank.service;

import com.bloodbank.dto.BloodRequestDto;
import com.bloodbank.model.BloodRequest;
import com.bloodbank.repository.BloodRequestRepository;
import com.bloodbank.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class BloodRequestService {

    private final BloodRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final InventoryService inventoryService;

    public BloodRequestService(BloodRequestRepository requestRepository,
                                UserRepository userRepository,
                                InventoryService inventoryService) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.inventoryService = inventoryService;
    }

    public List<BloodRequest> getAll(){
        return requestRepository.findAll();
    }

    public BloodRequest create(BloodRequestDto dto, String requestedByUserId){
        BloodRequest request = new BloodRequest();
        request.setPatientName(dto.getPatientName());
        request.setBloodType(dto.getBloodType());
        request.setUnits(dto.getUnits());
        request.setHospitalWard(dto.getHospitalWard());
        request.setNotes(dto.getNotes());

        try{
            request.setUrgency(BloodRequest.Urgency.valueOf(dto.getUrgency().toUpperCase()));
        }catch(Exception e){
            request.setUrgency(BloodRequest.Urgency.ROUTINE);
        }

        userRepository.findById(requestedByUserId).ifPresent(u -> {
            request.setRequestedBy(u.getFullName());
            request.setRequestedById(u.getId());
        });

        return requestRepository.save(request);
    }

    public BloodRequest updateStatus(String id, String statusValue){
        BloodRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Request not found"));

        BloodRequest.Status status;
        try{
            status = BloodRequest.Status.valueOf(statusValue.toUpperCase());
        }catch(Exception e){
            throw new IllegalArgumentException("Status must be PENDING, FULFILLED, or REJECTED.");
        }

        if (status == BloodRequest.Status.FULFILLED && request.getStatus() != BloodRequest.Status.FULFILLED){
            boolean deducted = inventoryService.tryDeduct(request.getBloodType(), request.getUnits());
            if (!deducted){
                throw new IllegalStateException("Not enough " + request.getBloodType() + " units in stock to fulfill this request.");
            }
        }

        request.setStatus(status);
        request.setUpdatedAt(Instant.now());
        return requestRepository.save(request);
    }
}
