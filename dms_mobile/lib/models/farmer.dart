class Farmer {
  final int id;
  final String? farmerCode;
  final String name;
  final String? email;
  final String? phone;
  final String? city;
  final bool hasCow;
  final int cowCount;
  final bool hasBuffalo;
  final int buffaloCount;
  final bool isActive;
  final String? createdAt;

  Farmer({
    required this.id,
    this.farmerCode,
    required this.name,
    this.email,
    this.phone,
    this.city,
    this.hasCow = false,
    this.cowCount = 0,
    this.hasBuffalo = false,
    this.buffaloCount = 0,
    this.isActive = true,
    this.createdAt,
  });

  factory Farmer.fromJson(Map<String, dynamic> json) {
    return Farmer(
      id: json['id'] ?? 0,
      farmerCode: json['farmerCode'] ?? json['farmer_code'],
      name: json['name'] ?? '',
      email: json['email'],
      phone: json['phone'],
      city: json['city'],
      hasCow: json['hasCow'] ?? json['has_cow'] ?? false,
      cowCount: json['cowCount'] ?? json['cow_count'] ?? 0,
      hasBuffalo: json['hasBuffalo'] ?? json['has_buffalo'] ?? false,
      buffaloCount: json['buffaloCount'] ?? json['buffalo_count'] ?? 0,
      isActive: json['isActive'] ?? json['is_active'] ?? true,
      createdAt: json['createdAt']?.toString(),
    );
  }

  String get cattleSummary {
    final parts = <String>[];
    if (hasCow) parts.add('🐄 $cowCount Cow${cowCount > 1 ? 's' : ''}');
    if (hasBuffalo) parts.add('🐃 $buffaloCount Buffalo${buffaloCount > 1 ? 's' : ''}');
    return parts.isEmpty ? 'No cattle' : parts.join(' · ');
  }
}
