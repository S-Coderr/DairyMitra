import 'package:flutter/foundation.dart' show kIsWeb;

class Endpoints {
  // Base URL - change this to match backend server
  static String get baseUrl {
    if (kIsWeb) return 'http://localhost:8080/api';
    // For Android emulator use 10.0.2.2, for iOS simulator use localhost
    return 'http://10.0.2.2:8080/api';
  }

  // ─── Auth (Public) ─────────────────────────
  static String get login => '$baseUrl/auth/login';
  static String get register => '$baseUrl/auth/register';
  static String get forgotPassword => '$baseUrl/auth/forgot-password';
  static String get companies => '$baseUrl/auth/companies';
  static String companyCities(int companyId) =>
      '$baseUrl/auth/companies/$companyId/cities';
  static String companyDairies(int companyId, String city) =>
      '$baseUrl/auth/companies/$companyId/cities/$city/dairies';

  // ─── Super Admin ───────────────────────────
  static String get superAdminStats => '$baseUrl/super-admin/stats';
  static String get superAdminCompanies => '$baseUrl/super-admin/companies';
  static String superAdminCompany(int id) =>
      '$baseUrl/super-admin/companies/$id';
  static String superAdminSubscription(int id) =>
      '$baseUrl/super-admin/companies/$id/subscription';
  static String get superAdminPendingAdmins =>
      '$baseUrl/super-admin/pending-admins';
  static String superAdminApproveAdmin(int tempId) =>
      '$baseUrl/super-admin/approve-admin/$tempId';
  static String superAdminRejectAdmin(int tempId) =>
      '$baseUrl/super-admin/reject-admin/$tempId';
  static String get superAdminAdmins => '$baseUrl/super-admin/admins';
  static String get superAdminOwners => '$baseUrl/super-admin/owners';
  static String get superAdminFarmers => '$baseUrl/super-admin/farmers';

  // ─── Dairy Company Admin ───────────────────
  static String get adminProfile => '$baseUrl/admin/profile';
  static String get adminPrices => '$baseUrl/admin/prices';
  static String get adminPendingOwners => '$baseUrl/admin/pending-owners';
  static String adminApproveOwner(int tempId) =>
      '$baseUrl/admin/approve-owner/$tempId';
  static String adminRejectOwner(int tempId) =>
      '$baseUrl/admin/reject-owner/$tempId';
  static String adminDeactivateOwner(int id) => '$baseUrl/admin/owners/$id';
  static String get adminOwnerPayments => '$baseUrl/admin/owner-payments';
  static String get adminMilkCollections => '$baseUrl/admin/milk-collections';
  static String get adminMilkCollectionsExport =>
      '$baseUrl/admin/milk-collections/export';
  static String get adminNotifications => '$baseUrl/admin/notifications';

  // ─── Dairy Owner ───────────────────────────
  static String get ownerProfile => '$baseUrl/owner/profile';
  static String get ownerPendingFarmers => '$baseUrl/owner/pending-farmers';
  static String ownerApproveFarmer(int tempId) =>
      '$baseUrl/owner/approve-farmer/$tempId';
  static String ownerRejectFarmer(int tempId) =>
      '$baseUrl/owner/reject-farmer/$tempId';
  static String get ownerFarmers => '$baseUrl/owner/farmers';
  static String get ownerFarmerSearch => '$baseUrl/owner/farmers/search';
  static String ownerFarmerProfile(int farmerId) =>
      '$baseUrl/owner/farmers/$farmerId/profile';
  static String ownerDeactivateFarmer(int farmerId) =>
      '$baseUrl/owner/farmers/$farmerId';
  static String get ownerMilkCollections => '$baseUrl/owner/milk-collections';
  static String get ownerMilkCollectionsExport =>
      '$baseUrl/owner/milk-collections/export';
  static String get ownerFarmerPayments => '$baseUrl/owner/farmer-payments';
  static String get ownerNotifications => '$baseUrl/owner/notifications';
  static String ownerNotificationRead(int id) =>
      '$baseUrl/owner/notifications/$id/read';

  // ─── Farmer ────────────────────────────────
  static String get farmerProfile => '$baseUrl/farmer/profile';
  static String get farmerMilkCollections =>
      '$baseUrl/farmer/milk-collections';
  static String get farmerPayments => '$baseUrl/farmer/payments';
  static String get farmerPrices => '$baseUrl/farmer/prices';
  static String get farmerNotifications => '$baseUrl/farmer/notifications';
  static String farmerNotificationRead(int id) =>
      '$baseUrl/farmer/notifications/$id/read';
}
