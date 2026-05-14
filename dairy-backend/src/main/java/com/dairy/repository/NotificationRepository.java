package com.dairy.repository;

import com.dairy.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    List<Notification> findByReceiverTypeAndReceiverIdOrderByCreatedAtDesc(
            Notification.ActorType receiverType, Integer receiverId);

    Optional<Notification> findByIdAndReceiverTypeAndReceiverId(
            Integer id, Notification.ActorType receiverType, Integer receiverId);
}
