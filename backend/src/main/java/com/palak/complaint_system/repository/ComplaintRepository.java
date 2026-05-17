package com.palak.complaint_system.repository;
import com.palak.complaint_system.entity.Complaint;
import com.palak.complaint_system.enums.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ComplaintRepository extends MongoRepository<Complaint, String>{

    List<Complaint> findByCreatedBy(String createdBy);
    Page<Complaint> findByStatus(ComplaintStatus status, Pageable pageable);
}
