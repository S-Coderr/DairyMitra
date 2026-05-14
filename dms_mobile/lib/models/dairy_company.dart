class DairyCompany {
  final int id;
  final String name;
  final bool isActive;
  final List<CompanyCityRef>? cities;

  DairyCompany({
    required this.id,
    required this.name,
    this.isActive = true,
    this.cities,
  });

  factory DairyCompany.fromJson(Map<String, dynamic> json) {
    return DairyCompany(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      isActive: json['isActive'] ?? json['is_active'] ?? true,
      cities: json['cities'] != null
          ? (json['cities'] as List)
              .map((c) => CompanyCityRef.fromJson(c))
              .toList()
          : null,
    );
  }
}

class CompanyCityRef {
  final int id;
  final String? state;
  final String city;

  CompanyCityRef({required this.id, this.state, required this.city});

  factory CompanyCityRef.fromJson(Map<String, dynamic> json) {
    return CompanyCityRef(
      id: json['id'] ?? 0,
      state: json['state'],
      city: json['city'] ?? '',
    );
  }
}
