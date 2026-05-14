class NotificationModel {
  final int id;
  final String? senderType;
  final int? senderId;
  final String receiverType;
  final int receiverId;
  final String message;
  final String notifType; // registration, approval, rejection, milk_entry, payment, general
  final bool isRead;
  final String? createdAt;

  NotificationModel({
    required this.id,
    this.senderType,
    this.senderId,
    required this.receiverType,
    required this.receiverId,
    required this.message,
    required this.notifType,
    this.isRead = false,
    this.createdAt,
  });

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    return NotificationModel(
      id: json['id'] ?? 0,
      senderType: json['senderType']?.toString(),
      senderId: json['senderId'],
      receiverType: json['receiverType']?.toString() ?? '',
      receiverId: json['receiverId'] ?? 0,
      message: json['message'] ?? '',
      notifType: json['notifType']?.toString() ?? 'general',
      isRead: json['isRead'] ?? json['is_read'] ?? false,
      createdAt: json['createdAt']?.toString(),
    );
  }

  String get icon {
    switch (notifType) {
      case 'registration':
        return '📝';
      case 'approval':
        return '✅';
      case 'rejection':
        return '❌';
      case 'milk_entry':
        return '🥛';
      case 'payment':
        return '💰';
      default:
        return '🔔';
    }
  }
}
