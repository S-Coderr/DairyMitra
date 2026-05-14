class CompanyCity {
  final int id;
  final String? state;
  final String city;
  final bool isActive;

  CompanyCity({
    required this.id,
    this.state,
    required this.city,
    this.isActive = true,
  });

  factory CompanyCity.fromJson(Map<String, dynamic> json) {
    return CompanyCity(
      id: json['id'] ?? 0,
      state: json['state'],
      city: json['city'] ?? '',
      isActive: json['isActive'] ?? json['is_active'] ?? true,
    );
  }
}
