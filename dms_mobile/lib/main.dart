import 'package:flutter/material.dart';
import 'package:dms_mobile/core/local_db/hive_service.dart';
import 'package:dms_mobile/app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Hive for offline storage
  await HiveService.init();

  runApp(const DmsApp());
}
