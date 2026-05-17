package com.palak.complaint_system.service;
import com.palak.complaint_system.dto.CreateComplaintRequest;
import com.palak.complaint_system.dto.PaginatedResponse;
import com.palak.complaint_system.entity.Complaint;
import com.palak.complaint_system.enums.ComplaintStatus;
import com.palak.complaint_system.exception.NotAuthenticatedException;
import com.palak.complaint_system.exception.ResourceNotFoundException;
import com.palak.complaint_system.repository.ComplaintRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final MongoTemplate mongoTemplate;

    public ComplaintService(ComplaintRepository complaintRepository, MongoTemplate mongoTemplate) {
        this.complaintRepository = complaintRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public void createComplaint(CreateComplaintRequest request){
        Complaint complaint = new Complaint();
        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new NotAuthenticatedException("User not authenticated");
        }
        String email = authentication.getName();
        complaint.setCreatedBy(email);
        complaint.setCreatedAt(LocalDateTime.now());
        complaint.setStatus(ComplaintStatus.OPEN);
        complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaint() {
        return complaintRepository.findAll();
    }

    public PaginatedResponse<Complaint> getComplaints(ComplaintStatus status,String category,int page, int size){

        PageRequest request =
                PageRequest.of(page, size, Sort.by("createdAt").descending());

        Query query = new Query();

        List<Criteria> criteriaList = new ArrayList<>();

        // ✅ Status filter
        if (status != null)
            criteriaList.add( Criteria.where("status").is(status));

        // ✅ Category filter
        if (category != null && !category.isBlank()) {
            criteriaList.add(
                    Criteria.where("category").regex("^" + category + "$", "i")
            );
        }

        // ✅ Attach criteria
        if (!criteriaList.isEmpty()) {
            query.addCriteria(
                    new Criteria().andOperator(
                            criteriaList.toArray(new Criteria[0])
                    )
            );
        }

        // ✅ Apply pagination
        query.with(request);

        // ✅ Fetch data
        List<Complaint> complaints =
                mongoTemplate.find(query, Complaint.class);

        // ✅ Total count (without pagination)
        long total =
                mongoTemplate.count(query.skip(0).limit(0), Complaint.class);

        // ✅ Build response
        PaginatedResponse<Complaint> response = new PaginatedResponse<>();
        response.setContent(complaints);
        response.setPage(page);
        response.setSize(size);
        response.setTotalElements(total);
        response.setTotalPages((int) Math.ceil((double) total / size));
        response.setLast(page >= response.getTotalPages() - 1);

        return response;
    }

    public List<Complaint> getUserComplaint(String createdBy) {
        return complaintRepository.findByCreatedBy(createdBy);
    }

    public void updateComplaintStatus(String id, ComplaintStatus status){
//        Optional<Complaint> optionalComplaint = complaintRepository.findById(id);
//        if(optionalComplaint.isPresent()){
//            Complaint complaint = optionalComplaint.get();
//            complaint.setStatus(status);
//            complaintRepository.save(complaint);
//        }else {
//            throw new RuntimeException("Complaint not found with id "+ id);
//        }
        Complaint complaint = complaintRepository
                .findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));
        complaint.setStatus(status);
        complaintRepository.save(complaint);
    }
}
