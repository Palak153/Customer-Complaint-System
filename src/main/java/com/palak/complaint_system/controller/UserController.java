package com.palak.complaint_system.controller;
import com.palak.complaint_system.dto.CreateComplaintRequest;
import com.palak.complaint_system.entity.Complaint;
import com.palak.complaint_system.service.ComplaintService;
import com.palak.complaint_system.service.UserService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user/complaints")
public class UserController {

    private final UserService userService;
    private final ComplaintService complaintService;
    public UserController(UserService userService, ComplaintService complaintService){
        this.userService = userService;
        this.complaintService = complaintService;
    }

    //create a complaint
    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public ResponseEntity<?> registerComplaint(@Valid @RequestBody CreateComplaintRequest request){
        complaintService.createComplaint(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Complaint created successfully");
    }

    @GetMapping("/{createdBy}")
    public List<Complaint> getComplaintsByUser(@PathVariable String createdBy){
        return complaintService.getUserComplaint(createdBy);
    }
}
