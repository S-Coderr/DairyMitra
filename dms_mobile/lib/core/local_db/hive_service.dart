import 'package:hive_flutter/hive_flutter.dart';
import 'package:dms_mobile/core/local_db/hive_models/pending_milk_entry.dart';

class HiveService {
  static const String pendingMilkBox = 'pending_milk';
  static const String milkCacheBox = 'milk_cache';
  static const String notificationsBox = 'notifications';
  static const String userCacheBox = 'user_cache';

  static Future<void> init() async {
    await Hive.initFlutter();

    // Register adapters
    if (!Hive.isAdapterRegistered(0)) {
      Hive.registerAdapter(PendingMilkEntryAdapter());
    }

    // Open boxes
    await Hive.openBox<PendingMilkEntry>(pendingMilkBox);
    await Hive.openBox(milkCacheBox);
    await Hive.openBox(notificationsBox);
    await Hive.openBox(userCacheBox);
  }

  static Box<PendingMilkEntry> get pendingMilk =>
      Hive.box<PendingMilkEntry>(pendingMilkBox);

  static Box get milkCache => Hive.box(milkCacheBox);

  static Box get notifications => Hive.box(notificationsBox);

  static Box get userCache => Hive.box(userCacheBox);

  static Future<void> clearAll() async {
    await pendingMilk.clear();
    await milkCache.clear();
    await notifications.clear();
    await userCache.clear();
  }
}
