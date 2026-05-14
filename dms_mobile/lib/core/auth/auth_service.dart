import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/core/auth/token_manager.dart';
import 'package:dms_mobile/models/login_response.dart';
import 'package:dms_mobile/models/dairy_company.dart';
import 'package:dms_mobile/models/company_city.dart';
import 'package:dms_mobile/models/dairy_owner_info.dart';

class AuthService {
  final ApiClient _api;
  final TokenManager _tokenManager;

  AuthService({ApiClient? api, TokenManager? tokenManager})
      : _api = api ?? ApiClient(),
        _tokenManager = tokenManager ?? TokenManager();

  /// Login with email/phone + password
  Future<LoginResponse> login(String emailOrPhone, String password) async {
    final response = await _api.post(
      Endpoints.login,
      body: {
        'emailOrPhone': emailOrPhone,
        'password': password,
      },
      auth: false,
    );

    // Response: { success: true, message: "...", data: { token, role, ... } }
    final data = response['data'];
    final loginResponse = LoginResponse.fromJson(data);

    // Store token and user info
    await _tokenManager.saveToken(loginResponse.token);
    await _tokenManager.saveUserInfo(
      role: loginResponse.role,
      userId: loginResponse.userId,
      name: loginResponse.name,
      companyId: loginResponse.companyId,
      profileComplete: loginResponse.profileComplete,
      approvalStatus: loginResponse.approvalStatus,
    );

    return loginResponse;
  }

  /// Register new user (goes to temp_registrations)
  Future<Map<String, dynamic>> register({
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
    final body = <String, dynamic>{
      'name': name,
      'password': password,
      'securityQuestion': securityQuestion,
      'securityAnswer': securityAnswer,
      'userType': userType,
    };
    if (email != null && email.isNotEmpty) body['email'] = email;
    if (phone != null && phone.isNotEmpty) body['phone'] = phone;
    if (companyId != null) body['companyId'] = companyId;
    if (city != null) body['city'] = city;
    if (state != null) body['state'] = state;
    if (dairyName != null) body['dairyName'] = dairyName;
    if (dairyCity != null) body['dairyCity'] = dairyCity;
    if (ownerId != null) body['ownerId'] = ownerId;
    if (cattleDetails != null) body['cattleDetails'] = cattleDetails;

    final response = await _api.post(
      Endpoints.register,
      body: body,
      auth: false,
    );
    return response as Map<String, dynamic>;
  }

  /// Reset password via security question
  Future<void> forgotPassword({
    required String emailOrPhone,
    required String securityQuestion,
    required String securityAnswer,
    required String newPassword,
  }) async {
    await _api.post(
      Endpoints.forgotPassword,
      body: {
        'emailOrPhone': emailOrPhone,
        'securityQuestion': securityQuestion,
        'securityAnswer': securityAnswer,
        'newPassword': newPassword,
      },
      auth: false,
    );
  }

  /// Get list of active dairy companies (for registration dropdown)
  Future<List<DairyCompany>> getCompanies() async {
    final response = await _api.get(Endpoints.companies, auth: false);
    final data = response['data'] as List;
    return data.map((c) => DairyCompany.fromJson(c)).toList();
  }

  /// Get cities under a company
  Future<List<CompanyCity>> getCities(int companyId) async {
    final response = await _api.get(
      Endpoints.companyCities(companyId),
      auth: false,
    );
    final data = response['data'] as List;
    return data.map((c) => CompanyCity.fromJson(c)).toList();
  }

  /// Get dairy owners in a specific city (for farmer registration)
  Future<List<DairyOwnerInfo>> getDairies(int companyId, String city) async {
    final response = await _api.get(
      Endpoints.companyDairies(companyId, city),
      auth: false,
    );
    final data = response['data'] as List;
    return data.map((d) => DairyOwnerInfo.fromJson(d)).toList();
  }

  /// Logout - clear all stored data
  Future<void> logout() async {
    await _tokenManager.clearAll();
  }
}
