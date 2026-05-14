class MilkCollection {
  final int id;
  final int? farmerId;
  final String? farmerName;
  final String? farmerCode;
  final String collectionDate;
  final String session; // 'morning' or 'evening'
  final String cattleType; // 'cow' or 'buffalo'
  final double quantityLiters;
  final double? fat;
  final double? snf;
  final double waterQty;
  final double amount;
  final String? createdAt;

  MilkCollection({
    required this.id,
    this.farmerId,
    this.farmerName,
    this.farmerCode,
    required this.collectionDate,
    required this.session,
    required this.cattleType,
    required this.quantityLiters,
    this.fat,
    this.snf,
    this.waterQty = 0,
    required this.amount,
    this.createdAt,
  });

  factory MilkCollection.fromJson(Map<String, dynamic> json) {
    // Handle nested farmer object from backend JPA serialization
    final farmer = json['farmer'] as Map<String, dynamic>?;
    return MilkCollection(
      id: json['id'] ?? 0,
      farmerId: farmer?['id'] ?? json['farmerId'],
      farmerName: farmer?['name'] ?? json['farmerName'],
      farmerCode: farmer?['farmerCode'] ?? json['farmerCode'],
      collectionDate: json['collectionDate']?.toString() ?? '',
      session: json['session']?.toString() ?? 'morning',
      cattleType: json['cattleType']?.toString() ?? 'cow',
      quantityLiters: _toDouble(json['quantityLiters']),
      fat: json['fat'] != null ? _toDouble(json['fat']) : null,
      snf: json['snf'] != null ? _toDouble(json['snf']) : null,
      waterQty: _toDouble(json['waterQty'] ?? 0),
      amount: _toDouble(json['amount']),
      createdAt: json['createdAt']?.toString(),
    );
  }

  static double _toDouble(dynamic v) {
    if (v is double) return v;
    if (v is int) return v.toDouble();
    if (v is String) return double.tryParse(v) ?? 0.0;
    return 0.0;
  }

  String get sessionDisplay => session == 'morning' ? '🌅 Morning' : '🌙 Evening';
  String get cattleDisplay => cattleType == 'cow' ? '🐄 Cow' : '🐃 Buffalo';
}
