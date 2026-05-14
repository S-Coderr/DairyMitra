import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/models/temp_registration.dart';

// ─── States ──────────────────────────────────
abstract class SuperAdminState {}
class SuperAdminInitial extends SuperAdminState {}
class SuperAdminLoading extends SuperAdminState {}
class SuperAdminError extends SuperAdminState { final String message; SuperAdminError(this.message); }
class SuperAdminStatsLoaded extends SuperAdminState { final Map<String, dynamic> stats; SuperAdminStatsLoaded(this.stats); }
class SuperAdminPendingAdminsLoaded extends SuperAdminState { final List<TempRegistration> pending; SuperAdminPendingAdminsLoaded(this.pending); }
class SuperAdminApproved extends SuperAdminState { final String message; SuperAdminApproved(this.message); }
class SuperAdminRejected extends SuperAdminState {}
class SuperAdminCompanyCreated extends SuperAdminState { final String message; SuperAdminCompanyCreated(this.message); }

// ─── Cubit ───────────────────────────────────
class SuperAdminCubit extends Cubit<SuperAdminState> {
  final ApiClient _api;
  SuperAdminCubit({ApiClient? api}) : _api = api ?? ApiClient(), super(SuperAdminInitial());

  Future<void> loadStats() async {
    emit(SuperAdminLoading());
    try {
      final resp = await _api.get(Endpoints.superAdminStats);
      emit(SuperAdminStatsLoaded(resp['data'] as Map<String, dynamic>));
    } catch (e) { emit(SuperAdminError(e.toString())); }
  }

  Future<void> loadPendingAdmins() async {
    emit(SuperAdminLoading());
    try {
      final resp = await _api.get(Endpoints.superAdminPendingAdmins);
      final list = (resp['data'] as List).map((t) => TempRegistration.fromJson(t)).toList();
      emit(SuperAdminPendingAdminsLoaded(list));
    } catch (e) { emit(SuperAdminError(e.toString())); }
  }

  Future<void> approveAdmin(int tempId) async {
    emit(SuperAdminLoading());
    try {
      final resp = await _api.post(Endpoints.superAdminApproveAdmin(tempId));
      emit(SuperAdminApproved(resp['message'] ?? 'Admin approved'));
    } catch (e) { emit(SuperAdminError(e.toString())); }
  }

  Future<void> rejectAdmin(int tempId, String reason) async {
    emit(SuperAdminLoading());
    try {
      await _api.post(Endpoints.superAdminRejectAdmin(tempId), body: {'reason': reason});
      emit(SuperAdminRejected());
    } catch (e) { emit(SuperAdminError(e.toString())); }
  }

  Future<void> createCompany({required String name, required List<Map<String, String>> cities}) async {
    emit(SuperAdminLoading());
    try {
      final resp = await _api.post(Endpoints.superAdminCompanies, body: {'name': name, 'cities': cities});
      emit(SuperAdminCompanyCreated(resp['message'] ?? 'Company created'));
    } catch (e) { emit(SuperAdminError(e.toString())); }
  }
}
