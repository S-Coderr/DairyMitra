class TempRegistration {
  final int id;
  final String name;
  final String? email;
  final String? phone;
  final String userType;
  final String? city;
  final String? state;
  final String? dairyName;
  final String? cattleDetails;
  final String status; // 'pending', 'approved', 'rejected'
  final String? rejectionReason;
  final String? registeredAt;

  TempRegistration({
    required this.id,
    required this.name,
    this.email,
    this.phone,
    required this.userType,
    this.city,
    this.state,
    this.dairyName,
    this.cattleDetails,
    this.status = 'pending',
    this.rejectionReason,
    this.registeredAt,
  });

  factory TempRegistration.fromJson(Map<String, dynamic> json) {
    return TempRegistration(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      email: json['email'],
      phone: json['phone'],
      userType: json['userType']?.toString() ?? '',
      city: json['city'],
      state: json['state'],
      dairyName: json['dairyName'] ?? json['dairy_name'],
      cattleDetails: json['cattleDetails'] ?? json['cattle_details'],
      status: json['status']?.toString() ?? 'pending',
      rejectionReason: json['rejectionReason'] ?? json['rejection_reason'],
      registeredAt: json['registeredAt']?.toString(),
    );
  }

  String get contactInfo => email ?? phone ?? 'N/A';
}
