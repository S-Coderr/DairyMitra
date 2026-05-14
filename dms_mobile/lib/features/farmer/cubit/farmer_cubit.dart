import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/models/milk_collection.dart';
import 'package:dms_mobile/models/farmer_payment.dart';
import 'package:dms_mobile/models/milk_price.dart';
import 'package:dms_mobile/models/notification_model.dart';

abstract class FarmerState {}
class FarmerInitial extends FarmerState {}
class FarmerLoading extends FarmerState {}
class FarmerError extends FarmerState { final String message; FarmerError(this.message); }
class FarmerCollectionsLoaded extends FarmerState { final List<MilkCollection> collections; FarmerCollectionsLoaded(this.collections); }
class FarmerPaymentsLoaded extends FarmerState { final List<FarmerPayment> payments; FarmerPaymentsLoaded(this.payments); }
class FarmerPricesLoaded extends FarmerState { final List<MilkPrice> prices; FarmerPricesLoaded(this.prices); }
class FarmerNotificationsLoaded extends FarmerState { final List<NotificationModel> notifications; FarmerNotificationsLoaded(this.notifications); }

class FarmerCubit extends Cubit<FarmerState> {
  final ApiClient _api;
  FarmerCubit({ApiClient? api}) : _api = api ?? ApiClient(), super(FarmerInitial());

  Future<void> loadCollections({String? date, int? year, int? month, String? cattleType}) async {
    emit(FarmerLoading());
    try {
      final params = <String, String>{};
      if (date != null) params['date'] = date;
      if (year != null) params['year'] = year.toString();
      if (month != null) params['month'] = month.toString();
      if (cattleType != null && cattleType.isNotEmpty) params['cattleType'] = cattleType;
      final resp = await _api.get(Endpoints.farmerMilkCollections, queryParams: params.isEmpty ? null : params);
      final list = (resp['data'] as List).map((c) => MilkCollection.fromJson(c)).toList();
      emit(FarmerCollectionsLoaded(list));
    } catch (e) { emit(FarmerError(e.toString())); }
  }

  Future<void> loadPayments() async {
    emit(FarmerLoading());
    try {
      final resp = await _api.get(Endpoints.farmerPayments);
      final list = (resp['data'] as List).map((p) => FarmerPayment.fromJson(p)).toList();
      emit(FarmerPaymentsLoaded(list));
    } catch (e) { emit(FarmerError(e.toString())); }
  }

  Future<void> loadPrices() async {
    try {
      final resp = await _api.get(Endpoints.farmerPrices);
      final list = (resp['data'] as List).map((p) => MilkPrice.fromJson(p)).toList();
      emit(FarmerPricesLoaded(list));
    } catch (e) { emit(FarmerError(e.toString())); }
  }

  Future<void> loadNotifications() async {
    try {
      final resp = await _api.get(Endpoints.farmerNotifications);
      final list = (resp['data'] as List).map((n) => NotificationModel.fromJson(n)).toList();
      emit(FarmerNotificationsLoaded(list));
    } catch (_) {}
  }

  Future<void> markNotificationRead(int id) async {
    try { await _api.put(Endpoints.farmerNotificationRead(id)); } catch (_) {}
  }
}
