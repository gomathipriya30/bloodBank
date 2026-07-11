package com.bloodbank.service;

import com.bloodbank.dto.DonorRequest;
import com.bloodbank.model.Donor;
import com.bloodbank.repository.DonorRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class DonorService {

    private static final long MIN_DAYS_BETWEEN_DONATIONS = 56;

    private final DonorRepository donorRepository;

    public DonorService(DonorRepository donorRepository) {
        this.donorRepository = donorRepository;
    }

    public List<Donor> getAll(){
        return donorRepository.findAll();
    }

    public Donor create(DonorRequest req, String createdByUserId){
        Donor donor = new Donor();
        donor.setFullName(req.getFullName());
        donor.setBloodType(req.getBloodType());
        donor.setPhone(req.getPhone());
        donor.setEmail(req.getEmail());
        donor.setAge(req.getAge());
        donor.setLastDonationDate(req.getLastDonationDate());
        donor.setCreatedBy(createdByUserId);
        donor.setEligible(computeEligibility(req.getLastDonationDate()));
        return donorRepository.save(donor);
    }

    public Donor updateEligibility(String id, boolean eligible){
        Donor donor = donorRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Donor not found"));
        donor.setEligible(eligible);
        donor.setUpdatedAt(Instant.now());
        return donorRepository.save(donor);
    }

    public Donor recordDonation(String id, LocalDate donationDate){
        Donor donor = donorRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Donor not found"));
        donor.setLastDonationDate(donationDate);
        donor.setEligible(false); // becomes eligible again after the rest period
        donor.setUpdatedAt(Instant.now());
        return donorRepository.save(donor);
    }

    public void delete(String id){
        if (!donorRepository.existsById(id)){
            throw new NoSuchElementException("Donor not found");
        }
        donorRepository.deleteById(id);
    }

    private boolean computeEligibility(LocalDate lastDonationDate){
        if (lastDonationDate == null) return true;
        return ChronoUnit.DAYS.between(lastDonationDate, LocalDate.now()) >= MIN_DAYS_BETWEEN_DONATIONS;
    }
}
