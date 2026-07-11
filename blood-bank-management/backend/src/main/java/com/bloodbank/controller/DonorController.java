package com.bloodbank.controller;

import com.bloodbank.dto.DonorRequest;
import com.bloodbank.dto.EligibilityUpdateRequest;
import com.bloodbank.model.Donor;
import com.bloodbank.service.DonorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/donors")
public class DonorController {

    private final DonorService donorService;

    public DonorController(DonorService donorService) {
        this.donorService = donorService;
    }

    @GetMapping
    public List<Donor> getAll(){
        return donorService.getAll();
    }

    @PostMapping
    public ResponseEntity<Donor> create(@Valid @RequestBody DonorRequest req, Authentication auth){
        String userId = (String) auth.getPrincipal();
        return ResponseEntity.ok(donorService.create(req, userId));
    }

    @PatchMapping("/{id}/eligibility")
    public ResponseEntity<Donor> updateEligibility(@PathVariable String id, @RequestBody EligibilityUpdateRequest req){
        return ResponseEntity.ok(donorService.updateEligibility(id, req.isEligible()));
    }

    @PostMapping("/{id}/donate")
    public ResponseEntity<Donor> recordDonation(@PathVariable String id, @RequestBody Map<String, String> body){
        var date = body.get("date") != null
                ? java.time.LocalDate.parse(body.get("date"))
                : java.time.LocalDate.now();
        return ResponseEntity.ok(donorService.recordDonation(id, date));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id){
        donorService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
