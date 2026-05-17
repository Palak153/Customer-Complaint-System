package com.palak.complaint_system.controller;
import com.palak.complaint_system.dto.PaginatedResponse;
import com.palak.complaint_system.dto.UpdateComplaintStatusRequest;
import com.palak.complaint_system.entity.Complaint;
import com.palak.complaint_system.entity.User;
import com.palak.complaint_system.enums.ComplaintStatus;
import com.palak.complaint_system.service.ComplaintService;
import com.palak.complaint_system.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class ComplaintController {

    private final UserService userService;
    private final ComplaintService complaintService;
    public ComplaintController(UserService userService, ComplaintService complaintService) {
        this.userService = userService;
        this.complaintService = complaintService;
    }


    @GetMapping("/complaints")
    public PaginatedResponse<Complaint> getComplaints(@RequestParam(required = false) ComplaintStatus status,@RequestParam(required = false) String category,@RequestParam(defaultValue = "0") int page , @RequestParam(defaultValue = "5") int size){
        return complaintService.getComplaints(status,category,page, size);
    }

//    @GetMapping("/complaints")
//    public List<Complaint> getAllComplaints(){
//        return complaintService.getAllComplaint();
//    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> get_all(){
        List<User> all = userService.getAll();
        if (all != null && !all.isEmpty()) {
            return new ResponseEntity<>(all, HttpStatus.OK);
        }
        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/complaints/{id}")
    public void updateStatus(@PathVariable String id , @Valid @RequestBody UpdateComplaintStatusRequest complaint){
        ComplaintStatus status = complaint.getStatus();
        complaintService.updateComplaintStatus(id,status);
    }
}
