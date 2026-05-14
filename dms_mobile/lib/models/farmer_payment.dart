class FarmerPayment {
  final int id;
  final int? farmerId;
  final String? farmerName;
  final String paymentDate;
  final double amount;
  final String paymentMode; // 'cash', 'upi', 'bank_transfer'
  final String? proofUrl;
  final String? notes;
  final String? createdAt;

  FarmerPayment({
    required this.id,
    this.farmerId,
    this.farmerName,
    required this.paymentDate,
    required this.amount,
    required this.paymentMode,
    this.proofUrl,
    this.notes,
    this.createdAt,
  });

  factory FarmerPayment.fromJson(Map<String, dynamic> json) {
    final farmer = json['farmer'] as Map<String, dynamic>?;
    return FarmerPayment(
      id: json['id'] ?? 0,
      farmerId: farmer?['id'] ?? json['farmerId'],
      farmerName: farmer?['name'] ?? json['farmerName'],
      paymentDate: json['paymentDate']?.toString() ?? '',
      amount: _toDouble(json['amount']),
      paymentMode: json['paymentMode']?.toString() ?? 'cash',
      proofUrl: json['proofUrl'] ?? json['proof_url'],
      notes: json['notes'],
      createdAt: json['createdAt']?.toString(),
    );
  }

  static double _toDouble(dynamic v) {
    if (v is double) return v;
    if (v is int) return v.toDouble();
    if (v is String) return double.tryParse(v) ?? 0.0;
    return 0.0;
  }

  String get modeDisplay {
    switch (paymentMode) {
      case 'cash':
        return '💵 Cash';
      case 'upi':
        return '📱 UPI';
      case 'bank_transfer':
        return '🏦 Bank Transfer';
      default:
        return paymentMode;
    }
  }
}
