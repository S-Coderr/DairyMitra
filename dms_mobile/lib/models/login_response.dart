class LoginResponse {
  final String token;
  final String role;
  final int userId;
  final String name;
  final int? companyId;
  final bool? profileComplete;
  final String? approvalStatus;

  LoginResponse({
    required this.token,
    required this.role,
    required this.userId,
    required this.name,
    this.companyId,
    this.profileComplete,
    this.approvalStatus,
  });

  factory LoginResponse.fromJson(Map<String, dynamic> json) {
    return LoginResponse(
      token: json['token'] ?? '',
      role: json['role'] ?? '',
      userId: json['userId'] ?? 0,
      name: json['name'] ?? '',
      companyId: json['companyId'],
      profileComplete: json['profileComplete'],
      approvalStatus: json['approvalStatus'],
    );
  }
}
