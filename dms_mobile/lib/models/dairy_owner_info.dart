class DairyOwnerInfo {
  final int id;
  final String? ownerCode;
  final String name;
  final String? email;
  final String? phone;
  final String? dairyName;
  final String? city;
  final String? location;
  final bool isActive;

  DairyOwnerInfo({
    required this.id,
    this.ownerCode,
    required this.name,
    this.email,
    this.phone,
    this.dairyName,
    this.city,
    this.location,
    this.isActive = true,
  });

  factory DairyOwnerInfo.fromJson(Map<String, dynamic> json) {
    return DairyOwnerInfo(
      id: json['id'] ?? 0,
      ownerCode: json['ownerCode'] ?? json['owner_code'],
      name: json['name'] ?? '',
      email: json['email'],
      phone: json['phone'],
      dairyName: json['dairyName'] ?? json['dairy_name'],
      city: json['city'],
      location: json['location'],
      isActive: json['isActive'] ?? json['is_active'] ?? true,
    );
  }
}
