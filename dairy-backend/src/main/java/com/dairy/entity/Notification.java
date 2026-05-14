package com.dairy.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Enumerated(EnumType.STRING)
    @Column(name = "sender_type", nullable = false)
    private ActorType senderType;

    @Column(name = "sender_id")
    private Integer senderId;

    @Enumerated(EnumType.STRING)
    @Column(name = "receiver_type", nullable = false)
    private ActorType receiverType;

    @Column(name = "receiver_id", nullable = false)
    private Integer receiverId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(name = "notif_type", nullable = false)
    private NotifType notifType;

    @Column(name = "is_read")
    private Boolean isRead = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum ActorType {
        system, super_admin, dairy_company_admin, dairy_owner, farmer
    }

    public enum NotifType {
        registration, approval, rejection, milk_entry, payment, general
    }
}
