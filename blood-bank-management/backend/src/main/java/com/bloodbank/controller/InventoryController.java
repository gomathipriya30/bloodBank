package com.bloodbank.controller;

import com.bloodbank.dto.InventoryAdjustRequest;
import com.bloodbank.model.BloodInventory;
import com.bloodbank.service.InventoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public List<BloodInventory> getAll(){
        return inventoryService.getAll();
    }

    @PatchMapping("/{bloodType}/adjust")
    public ResponseEntity<BloodInventory> adjust(@PathVariable String bloodType, @RequestBody InventoryAdjustRequest req){
        return ResponseEntity.ok(inventoryService.adjust(bloodType, req.getUnitsDelta()));
    }
}
