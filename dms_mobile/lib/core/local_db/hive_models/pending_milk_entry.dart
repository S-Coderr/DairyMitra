import 'package:hive/hive.dart';

part 'pending_milk_entry.g.dart';

@HiveType(typeId: 0)
class PendingMilkEntry extends HiveObject {
  @HiveField(0)
  late int farmerId;

  @HiveField(1)
  late String farmerName;

  @HiveField(2)
  late String collectionDate;

  @HiveField(3)
  late String session;

  @HiveField(4)
  late String entriesJson; // JSON string of List<Map>

  @HiveField(5)
  late bool synced;

  @HiveField(6)
  late DateTime createdAt;

  PendingMilkEntry({
    required this.farmerId,
    required this.farmerName,
    required this.collectionDate,
    required this.session,
    required this.entriesJson,
    this.synced = false,
    DateTime? createdAt,
  }) : createdAt = createdAt ?? DateTime.now();
}
