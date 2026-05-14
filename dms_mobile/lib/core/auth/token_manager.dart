import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class TokenManager {
  static const _tokenKey = 'jwt_token';
  static const _roleKey = 'user_role';
  static const _userIdKey = 'user_id';
  static const _nameKey = 'user_name';
  static const _companyIdKey = 'company_id';
  static const _profileCompleteKey = 'profile_complete';
  static const _approvalStatusKey = 'approval_status';

  final FlutterSecureStorage _storage;

  TokenManager({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage();

  // ─── Token ─────────────────────────────────
  Future<void> saveToken(String token) async {
    await _storage.write(key: _tokenKey, value: token);
  }

  Future<String?> getToken() async {
    return await _storage.read(key: _tokenKey);
  }

  Future<bool> hasToken() async {
    final token = await getToken();
    if (token == null) return false;
    // Check if token is expired by decoding JWT payload
    return !_isTokenExpired(token);
  }

  bool _isTokenExpired(String token) {
    try {
      final parts = token.split('.');
      if (parts.length != 3) return true;

      // Decode payload (base64)
      String payload = parts[1];
      // Add padding if needed
      while (payload.length % 4 != 0) {
        payload += '=';
      }
      final decoded = utf8.decode(base64Url.decode(payload));
      final Map<String, dynamic> data = jsonDecode(decoded);

      final exp = data['exp'] as int?;
      if (exp == null) return true;

      final expiry = DateTime.fromMillisecondsSinceEpoch(exp * 1000);
      return DateTime.now().isAfter(expiry);
    } catch (_) {
      return true;
    }
  }

  // ─── User Info ─────────────────────────────
  Future<void> saveUserInfo({
    required String role,
    required int userId,
    required String name,
    int? companyId,
    bool? profileComplete,
    String? approvalStatus,
  }) async {
    await _storage.write(key: _roleKey, value: role);
    await _storage.write(key: _userIdKey, value: userId.toString());
    await _storage.write(key: _nameKey, value: name);
    if (companyId != null) {
      await _storage.write(key: _companyIdKey, value: companyId.toString());
    }
    if (profileComplete != null) {
      await _storage.write(
          key: _profileCompleteKey, value: profileComplete.toString());
    }
    if (approvalStatus != null) {
      await _storage.write(key: _approvalStatusKey, value: approvalStatus);
    }
  }

  Future<String?> getRole() async {
    return await _storage.read(key: _roleKey);
  }

  Future<int?> getUserId() async {
    final id = await _storage.read(key: _userIdKey);
    return id != null ? int.tryParse(id) : null;
  }

  Future<String?> getName() async {
    return await _storage.read(key: _nameKey);
  }

  Future<int?> getCompanyId() async {
    final id = await _storage.read(key: _companyIdKey);
    return id != null ? int.tryParse(id) : null;
  }

  Future<bool> isProfileComplete() async {
    final val = await _storage.read(key: _profileCompleteKey);
    return val == 'true';
  }

  Future<String?> getApprovalStatus() async {
    return await _storage.read(key: _approvalStatusKey);
  }

  // ─── Clear ─────────────────────────────────
  Future<void> clearAll() async {
    await _storage.deleteAll();
  }
}
