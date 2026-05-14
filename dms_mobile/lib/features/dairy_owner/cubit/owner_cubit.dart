import 'dart:typed_data';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/models/farmer.dart';
import 'package:dms_mobile/models/milk_collection.dart';
import 'package:dms_mobile/models/farmer_payment.dart';
import 'package:dms_mobile/models/notification_model.dart';
import 'package:dms_mobile/models/temp_registration.dart';

// ─── States ──────────────────────────────────
abstract class OwnerState {}
class OwnerInitial extends OwnerState {}
class OwnerLoading extends OwnerState {}
class OwnerError extends OwnerState { final String message; OwnerError(this.message); }
class OwnerFarmersLoaded extends OwnerState { final List<Farmer> farmers; OwnerFarmersLoaded(this.farmers); }
class OwnerFarmerSearchResult extends OwnerState { final List<Farmer> results; OwnerFarmerSearchResult(this.results); }
class OwnerPendingFarmersLoaded extends OwnerState { final List<TempRegistration> pending; OwnerPendingFarmersLoaded(this.pending); }
class OwnerFarmerApproved extends OwnerState { final String message; OwnerFarmerApproved(this.message); }
class OwnerFarmerRejected extends OwnerState {}
class OwnerCollectionSubmitted extends OwnerState { final double totalAmount; final List<int> ids; OwnerCollectionSubmitted(this.totalAmount, this.ids); }
class OwnerCollectionsLoaded extends OwnerState { final List<MilkCollection> collections; OwnerCollectionsLoaded(this.collections); }
class OwnerPaymentRecorded extends OwnerState {}
class OwnerPaymentsLoaded extends OwnerState { final List<FarmerPayment> payments; OwnerPaymentsLoaded(this.payments); }
class OwnerNotificationsLoaded extends OwnerState { final List<NotificationModel> notifications; OwnerNotificationsLoaded(this.notifications); }
class OwnerFarmerProfileLoaded extends OwnerState { final Farmer farmer; final List<MilkCollection> collections; final List<FarmerPayment> payments; OwnerFarmerProfileLoaded(this.farmer, this.collections, this.payments); }

// ─── Cubit ───────────────────────────────────
class OwnerCubit extends Cubit<OwnerState> {
  final ApiClient _api;
  OwnerCubit({ApiClient? api}) : _api = api ?? ApiClient(), super(OwnerInitial());

  Future<void> loadFarmers({bool? active}) async {
    emit(OwnerLoading());
    try {
      final params = <String, String>{};
      if (active != null) params['active'] = active.toString();
      final resp = await _api.get(Endpoints.ownerFarmers, queryParams: params.isEmpty ? null : params);
      final list = (resp['data'] as List).map((f) => Farmer.fromJson(f)).toList();
      emit(OwnerFarmersLoaded(list));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> searchFarmers(String query) async {
    if (query.isEmpty) { emit(OwnerFarmerSearchResult([])); return; }
    try {
      final resp = await _api.get(Endpoints.ownerFarmerSearch, queryParams: {'q': query});
      final list = (resp['farmers'] as List).map((f) => Farmer.fromJson(f)).toList();
      emit(OwnerFarmerSearchResult(list));
    } catch (e) { emit(OwnerFarmerSearchResult([])); }
  }

  Future<void> loadPendingFarmers() async {
    emit(OwnerLoading());
    try {
      final resp = await _api.get(Endpoints.ownerPendingFarmers);
      final list = (resp['data'] as List).map((t) => TempRegistration.fromJson(t)).toList();
      emit(OwnerPendingFarmersLoaded(list));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> approveFarmer(int tempId) async {
    emit(OwnerLoading());
    try {
      final resp = await _api.post(Endpoints.ownerApproveFarmer(tempId));
      emit(OwnerFarmerApproved(resp['message'] ?? 'Farmer approved'));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> rejectFarmer(int tempId, String reason) async {
    emit(OwnerLoading());
    try {
      await _api.post(Endpoints.ownerRejectFarmer(tempId), body: {'reason': reason});
      emit(OwnerFarmerRejected());
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> submitMilkCollection({
    required int farmerId, required String collectionDate,
    required String session, required List<Map<String, dynamic>> entries,
  }) async {
    emit(OwnerLoading());
    try {
      final resp = await _api.post(Endpoints.ownerMilkCollections, body: {
        'farmerId': farmerId, 'collectionDate': collectionDate,
        'session': session, 'entries': entries,
      });
      final total = (resp['totalAmount'] as num).toDouble();
      final ids = (resp['collectionIds'] as List).map((e) => e as int).toList();
      emit(OwnerCollectionSubmitted(total, ids));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> loadCollections({int? farmerId, String? date, int? year, int? month}) async {
    emit(OwnerLoading());
    try {
      final params = <String, String>{};
      if (farmerId != null) params['farmerId'] = farmerId.toString();
      if (date != null) params['date'] = date;
      if (year != null) params['year'] = year.toString();
      if (month != null) params['month'] = month.toString();
      final resp = await _api.get(Endpoints.ownerMilkCollections, queryParams: params.isEmpty ? null : params);
      final list = (resp['data'] as List).map((c) => MilkCollection.fromJson(c)).toList();
      emit(OwnerCollectionsLoaded(list));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> recordPayment({
    required int farmerId, required String paymentDate,
    required String amount, required String paymentMode,
    Uint8List? proofBytes, String? proofName,
  }) async {
    emit(OwnerLoading());
    try {
      await _api.postMultipart(Endpoints.ownerFarmerPayments, fields: {
        'farmerId': farmerId.toString(), 'paymentDate': paymentDate,
        'amount': amount, 'paymentMode': paymentMode,
      }, fileBytes: proofBytes, fileName: proofName);
      emit(OwnerPaymentRecorded());
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> loadPayments() async {
    emit(OwnerLoading());
    try {
      final resp = await _api.get(Endpoints.ownerFarmerPayments);
      final list = (resp['data'] as List).map((p) => FarmerPayment.fromJson(p)).toList();
      emit(OwnerPaymentsLoaded(list));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> loadNotifications() async {
    try {
      final resp = await _api.get(Endpoints.ownerNotifications);
      final list = (resp['data'] as List).map((n) => NotificationModel.fromJson(n)).toList();
      emit(OwnerNotificationsLoaded(list));
    } catch (_) {}
  }

  Future<void> markNotificationRead(int id) async {
    try { await _api.put(Endpoints.ownerNotificationRead(id)); } catch (_) {}
  }

  Future<void> loadFarmerProfile(int farmerId) async {
    emit(OwnerLoading());
    try {
      final resp = await _api.get(Endpoints.ownerFarmerProfile(farmerId));
      final data = resp['data'];
      final farmer = Farmer.fromJson(data['farmer']);
      final collections = (data['milkCollections'] as List).map((c) => MilkCollection.fromJson(c)).toList();
      final payments = (data['payments'] as List).map((p) => FarmerPayment.fromJson(p)).toList();
      emit(OwnerFarmerProfileLoaded(farmer, collections, payments));
    } catch (e) { emit(OwnerError(e.toString())); }
  }

  Future<void> deactivateFarmer(int farmerId) async {
    emit(OwnerLoading());
    try {
      await _api.delete(Endpoints.ownerDeactivateFarmer(farmerId));
      loadFarmers();
    } catch (e) { emit(OwnerError(e.toString())); }
  }
}
