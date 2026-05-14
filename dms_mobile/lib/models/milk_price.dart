class MilkPrice {
  final int id;
  final String cattleType; // 'cow' or 'buffalo'
  final double fatPricePerKg;
  final double snfPricePerKg;
  final String effectiveFrom;
  final String? effectiveTo;

  MilkPrice({
    required this.id,
    required this.cattleType,
    required this.fatPricePerKg,
    required this.snfPricePerKg,
    required this.effectiveFrom,
    this.effectiveTo,
  });

  factory MilkPrice.fromJson(Map<String, dynamic> json) {
    return MilkPrice(
      id: json['id'] ?? 0,
      cattleType: json['cattleType']?.toString() ?? 'cow',
      fatPricePerKg: _toDouble(json['fatPricePerKg']),
      snfPricePerKg: _toDouble(json['snfPricePerKg']),
      effectiveFrom: json['effectiveFrom']?.toString() ?? '',
      effectiveTo: json['effectiveTo']?.toString(),
    );
  }

  static double _toDouble(dynamic v) {
    if (v is double) return v;
    if (v is int) return v.toDouble();
    if (v is String) return double.tryParse(v) ?? 0.0;
    return 0.0;
  }

  bool get isActive => effectiveTo == null;
  String get cattleDisplay => cattleType == 'cow' ? '🐄 Cow' : '🐃 Buffalo';
}
