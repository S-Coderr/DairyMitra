import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dms_mobile/core/auth/auth_service.dart';
import 'package:dms_mobile/models/login_response.dart';
import 'package:dms_mobile/models/dairy_company.dart';
import 'package:dms_mobile/models/company_city.dart';
import 'package:dms_mobile/models/dairy_owner_info.dart';

// ─── States ──────────────────────────────────

abstract class AuthState {}

class AuthInitial extends AuthState {}

class AuthLoading extends AuthState {}

class AuthLoginSuccess extends AuthState {
  final LoginResponse loginResponse;
  AuthLoginSuccess(this.loginResponse);
}

class AuthRegisterSuccess extends AuthState {
  final String message;
  AuthRegisterSuccess(this.message);
}

class AuthForgotPasswordSuccess extends AuthState {}

class AuthError extends AuthState {
  final String message;
  AuthError(this.message);
}

class AuthCompaniesLoaded extends AuthState {
  final List<DairyCompany> companies;
  AuthCompaniesLoaded(this.companies);
}

class AuthCitiesLoaded extends AuthState {
  final List<CompanyCity> cities;
  AuthCitiesLoaded(this.cities);
}

class AuthDairiesLoaded extends AuthState {
  final List<DairyOwnerInfo> dairies;
  AuthDairiesLoaded(this.dairies);
}

// ─── Cubit ───────────────────────────────────

class AuthCubit extends Cubit<AuthState> {
  final AuthService _authService;

  // Cached dropdown data
  List<DairyCompany> companies = [];
  List<CompanyCity> cities = [];
  List<DairyOwnerInfo> dairies = [];

  AuthCubit({AuthService? authService})
      : _authService = authService ?? AuthService(),
        super(AuthInitial());

  Future<void> login(String emailOrPhone, String password) async {
    emit(AuthLoading());
    try {
      final response = await _authService.login(emailOrPhone, password);
      emit(AuthLoginSuccess(response));
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }

  Future<void> register({
    required String name,
    String? email,
    String? phone,
    required String password,
    required String securityQuestion,
    required String securityAnswer,
    required String userType,
    int? companyId,
    String? city,
    String? state,
    String? dairyName,
    String? dairyCity,
    int? ownerId,
    String? cattleDetails,
  }) async {
    emit(AuthLoading());
    try {
      final response = await _authService.register(
        name: name,
        email: email,
        phone: phone,
        password: password,
        securityQuestion: securityQuestion,
        securityAnswer: securityAnswer,
        userType: userType,
        companyId: companyId,
        city: city,
        state: state,
        dairyName: dairyName,
        dairyCity: dairyCity,
        ownerId: ownerId,
        cattleDetails: cattleDetails,
      );
      emit(AuthRegisterSuccess(
          response['message'] ?? 'Registration submitted. Await approval.'));
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }

  Future<void> forgotPassword({
    required String emailOrPhone,
    required String securityQuestion,
    required String securityAnswer,
    required String newPassword,
  }) async {
    emit(AuthLoading());
    try {
      await _authService.forgotPassword(
        emailOrPhone: emailOrPhone,
        securityQuestion: securityQuestion,
        securityAnswer: securityAnswer,
        newPassword: newPassword,
      );
      emit(AuthForgotPasswordSuccess());
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }

  Future<void> loadCompanies() async {
    try {
      companies = await _authService.getCompanies();
      emit(AuthCompaniesLoaded(companies));
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }

  Future<void> loadCities(int companyId) async {
    try {
      cities = await _authService.getCities(companyId);
      emit(AuthCitiesLoaded(cities));
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }

  Future<void> loadDairies(int companyId, String city) async {
    try {
      dairies = await _authService.getDairies(companyId, city);
      emit(AuthDairiesLoaded(dairies));
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }
}
