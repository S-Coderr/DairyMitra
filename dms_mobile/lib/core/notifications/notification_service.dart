import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/models/notification_model.dart';

class NotificationService {
  final ApiClient _api;

  NotificationService({ApiClient? api}) : _api = api ?? ApiClient();

  /// Get notifications for a role
  Future<List<NotificationModel>> getNotifications(String role) async {
    final url = role == 'DAIRY_OWNER'
        ? Endpoints.ownerNotifications
        : Endpoints.farmerNotifications;

    final response = await _api.get(url);
    final data = response['data'] as List;
    return data.map((n) => NotificationModel.fromJson(n)).toList();
  }

  /// Mark notification as read
  Future<void> markAsRead(String role, int notificationId) async {
    final url = role == 'DAIRY_OWNER'
        ? Endpoints.ownerNotificationRead(notificationId)
        : Endpoints.farmerNotificationRead(notificationId);

    await _api.put(url);
  }

  /// Get unread count
  Future<int> getUnreadCount(String role) async {
    final notifications = await getNotifications(role);
    return notifications.where((n) => !n.isRead).length;
  }
}
