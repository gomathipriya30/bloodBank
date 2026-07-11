package com.bloodbank.controller;

import com.bloodbank.dto.BloodRequestDto;
import com.bloodbank.dto.StatusUpdateRequest;
import com.bloodbank.model.BloodRequest;
import com.bloodbank.service.BloodRequestService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class BloodRequestController {

    private final BloodRequestService requestService;

    public BloodRequestController(BloodRequestService requestService) {
        this.requestService = requestService;
    }

    @GetMapping
    public List<BloodRequest> getAll(){
        return requestService.getAll();
    }

    @PostMapping
    public ResponseEntity<BloodRequest> create(@Valid @RequestBody BloodRequestDto dto, Authentication auth){
        String userId = (String) auth.getPrincipal();
        return ResponseEntity.ok(requestService.create(dto, userId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<BloodRequest> updateStatus(@PathVariable String id, @RequestBody StatusUpdateRequest req){
        return ResponseEntity.ok(requestService.updateStatus(id, req.getStatus()));
    }
}
