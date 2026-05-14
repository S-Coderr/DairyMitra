import 'dart:async';
import 'dart:convert';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import 'package:dms_mobile/core/api/api_client.dart';
import 'package:dms_mobile/core/api/endpoints.dart';
import 'package:dms_mobile/core/local_db/hive_service.dart';

class SyncManager {
  final ApiClient _api;
  final Connectivity _connectivity;
  StreamSubscription? _subscription;

  // Global key for showing snackbars
  static final GlobalKey<ScaffoldMessengerState> messengerKey =
      GlobalKey<ScaffoldMessengerState>();

  SyncManager({ApiClient? api, Connectivity? connectivity})
      : _api = api ?? ApiClient(),
        _connectivity = connectivity ?? Connectivity();

  /// Start listening for connectivity changes
  void startListening() {
    _subscription = _connectivity.onConnectivityChanged.listen((results) {
      // results is a List<ConnectivityResult>
      final hasConnection = results.any((r) => r != ConnectivityResult.none);
      if (hasConnection) {
        syncPendingEntries();
      }
    });
  }

  /// Stop listening
  void stopListening() {
    _subscription?.cancel();
  }

  /// Check if device has internet
  Future<bool> hasInternet() async {
    final results = await _connectivity.checkConnectivity();
    return results.any((r) => r != ConnectivityResult.none);
  }

  /// Sync all pending milk entries to server
  Future<void> syncPendingEntries() async {
    final box = HiveService.pendingMilk;
    final unsynced = box.values.where((e) => !e.synced).toList();

    if (unsynced.isEmpty) return;

    int successCount = 0;

    for (final entry in unsynced) {
      try {
        final entries = jsonDecode(entry.entriesJson) as List;
        await _api.post(
          Endpoints.ownerMilkCollections,
          body: {
            'farmerId': entry.farmerId,
            'collectionDate': entry.collectionDate,
            'session': entry.session,
            'entries': entries,
          },
        );
        entry.synced = true;
        await entry.save();
        successCount++;
      } catch (_) {
        // Skip failed entries, will retry next time
      }
    }

    if (successCount > 0) {
      _showSnackBar('$successCount offline entries synced successfully ✓');
    }
  }

  /// Get count of pending entries
  int get pendingCount {
    return HiveService.pendingMilk.values.where((e) => !e.synced).length;
  }

  void _showSnackBar(String message) {
    messengerKey.currentState?.showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green.shade700,
        behavior: SnackBarBehavior.floating,
        duration: const Duration(seconds: 3),
      ),
    );
  }
}
