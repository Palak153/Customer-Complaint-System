package com.palak.complaint_system.entity;
import com.palak.complaint_system.enums.ComplaintStatus;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@Document(collection = "complaints")
public class Complaint {

    @Id
    private String id;

    private String title;

    private String description;

    private String category;

    private ComplaintStatus status;

    private String createdBy;

    private String assignedTo;

    private LocalDateTime createdAt;
}
