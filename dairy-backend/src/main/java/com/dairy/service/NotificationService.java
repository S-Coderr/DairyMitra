package com.dairy.service;

import com.dairy.entity.Notification;
import com.dairy.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notifRepo;

    public void saveNotification(Notification.ActorType senderType, Integer senderId,
                               Notification.ActorType receiverType, Integer receiverId,
                               String message, Notification.NotifType type) {
        Notification n = new Notification();
        n.setSenderType(senderType);
        n.setSenderId(senderId);
        n.setReceiverType(receiverType);
        n.setReceiverId(receiverId);
        n.setMessage(message);
        n.setNotifType(type);
        notifRepo.save(n);
    }

    public java.util.List<Notification> getNotifications(Notification.ActorType receiverType, Integer receiverId) {
        return notifRepo.findByReceiverTypeAndReceiverIdOrderByCreatedAtDesc(receiverType, receiverId);
    }

    public Notification markAsRead(Integer notificationId, Notification.ActorType receiverType, Integer receiverId) {
        Notification notif = notifRepo.findByIdAndReceiverTypeAndReceiverId(notificationId, receiverType, receiverId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notif.setIsRead(true);
        return notifRepo.save(notif);
    }
}
