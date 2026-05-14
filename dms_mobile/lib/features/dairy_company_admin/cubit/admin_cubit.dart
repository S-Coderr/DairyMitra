import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/models/temp_registration.dart';
import 'package:dms_mobile/models/milk_price.dart';
import 'package:dms_mobile/models/notification_model.dart';

// ─── States ──────────────────────────────────
abstract class AdminState {}
class AdminInitial extends AdminState {}
class AdminLoading extends AdminState {}
class AdminError extends AdminState { final String message; AdminError(this.message); }
class AdminPendingOwnersLoaded extends AdminState { final List<TempRegistration> pending; AdminPendingOwnersLoaded(this.pending); }
class AdminOwnerApproved extends AdminState { final String message; AdminOwnerApproved(this.message); }
class AdminOwnerRejected extends AdminState {}
class AdminPricesLoaded extends AdminState { final List<MilkPrice> prices; AdminPricesLoaded(this.prices); }
class AdminPriceSet extends AdminState { final String message; AdminPriceSet(this.message); }
class AdminNotificationsLoaded extends AdminState { final List<NotificationModel> notifications; AdminNotificationsLoaded(this.notifications); }

// ─── Cubit ───────────────────────────────────
class AdminCubit extends Cubit<AdminState> {
  final ApiClient _api;
  AdminCubit({ApiClient? api}) : _api = api ?? ApiClient(), super(AdminInitial());

  Future<void> loadPendingOwners() async {
    emit(AdminLoading());
    try {
      final resp = await _api.get(Endpoints.adminPendingOwners);
      final list = (resp['data'] as List).map((t) => TempRegistration.fromJson(t)).toList();
      emit(AdminPendingOwnersLoaded(list));
    } catch (e) { emit(AdminError(e.toString())); }
  }

  Future<void> approveOwner(int tempId) async {
    emit(AdminLoading());
    try {
      final resp = await _api.post(Endpoints.adminApproveOwner(tempId));
      emit(AdminOwnerApproved(resp['message'] ?? 'Owner approved'));
    } catch (e) { emit(AdminError(e.toString())); }
  }

  Future<void> rejectOwner(int tempId, String reason) async {
    emit(AdminLoading());
    try {
      await _api.post(Endpoints.adminRejectOwner(tempId), body: {'reason': reason});
      emit(AdminOwnerRejected());
    } catch (e) { emit(AdminError(e.toString())); }
  }

  Future<void> loadPrices() async {
    emit(AdminLoading());
    try {
      final resp = await _api.get(Endpoints.adminPrices);
      final list = (resp['data'] as List).map((p) => MilkPrice.fromJson(p)).toList();
      emit(AdminPricesLoaded(list));
    } catch (e) { emit(AdminError(e.toString())); }
  }

  Future<void> setPrice({required String cattleType, required double fatPrice, required double snfPrice}) async {
    emit(AdminLoading());
    try {
      final resp = await _api.post(Endpoints.adminPrices, body: {
        'cattleType': cattleType,
        'fatPrice': fatPrice,
        'snfPrice': snfPrice,
      });
      emit(AdminPriceSet(resp['message'] ?? 'Price set successfully'));
    } catch (e) { emit(AdminError(e.toString())); }
  }

  Future<void> loadNotifications() async {
    try {
      final resp = await _api.get(Endpoints.adminNotifications);
      final list = (resp['data'] as List).map((n) => NotificationModel.fromJson(n)).toList();
      emit(AdminNotificationsLoaded(list));
    } catch (_) {}
  }
}
