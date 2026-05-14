import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/core/sync/sync_manager.dart';

// Auth
import 'package:dms_mobile/features/auth/cubit/auth_cubit.dart';
import 'package:dms_mobile/features/auth/screens/splash_screen.dart';
import 'package:dms_mobile/features/auth/screens/login_screen.dart';
import 'package:dms_mobile/features/auth/screens/register_screen.dart';
import 'package:dms_mobile/features/auth/screens/forgot_password_screen.dart';

// Landing
import 'package:dms_mobile/features/landing/screens/landing_screen.dart';

// Super Admin
import 'package:dms_mobile/features/super_admin/cubit/super_admin_cubit.dart';
import 'package:dms_mobile/features/super_admin/screens/super_admin_dashboard_screen.dart';

// Dairy Company Admin
import 'package:dms_mobile/features/dairy_company_admin/cubit/admin_cubit.dart';
import 'package:dms_mobile/features/dairy_company_admin/screens/admin_dashboard_screen.dart';

// Dairy Owner
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';
import 'package:dms_mobile/features/dairy_owner/screens/owner_dashboard_screen.dart';
import 'package:dms_mobile/features/dairy_owner/screens/add_collection_screen.dart';
import 'package:dms_mobile/features/dairy_owner/screens/owner_collections_screen.dart';
import 'package:dms_mobile/features/dairy_owner/screens/record_payment_screen.dart';
import 'package:dms_mobile/features/dairy_owner/screens/farmer_detail_screen.dart';
import 'package:dms_mobile/features/dairy_owner/screens/owner_notifications_screen.dart';

// Farmer
import 'package:dms_mobile/features/farmer/cubit/farmer_cubit.dart';
import 'package:dms_mobile/features/farmer/screens/farmer_dashboard_screen.dart';
import 'package:dms_mobile/features/farmer/screens/farmer_notifications_screen.dart';

class DmsApp extends StatefulWidget {
  const DmsApp({super.key});
  @override
  State<DmsApp> createState() => _DmsAppState();
}

class _DmsAppState extends State<DmsApp> {
  late SyncManager _syncManager;

  @override
  void initState() {
    super.initState();
    _syncManager = SyncManager();
    _syncManager.startListening();
  }

  @override
  void dispose() {
    _syncManager.stopListening();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MultiBlocProvider(
      providers: [
        BlocProvider(create: (_) => AuthCubit()),
        BlocProvider(create: (_) => SuperAdminCubit()),
        BlocProvider(create: (_) => AdminCubit()),
        BlocProvider(create: (_) => OwnerCubit()),
        BlocProvider(create: (_) => FarmerCubit()),
      ],
      child: MaterialApp(
        title: 'Dairy MS',
        debugShowCheckedModeBanner: false,
        scaffoldMessengerKey: SyncManager.messengerKey,
        theme: AppTheme.lightTheme,
        darkTheme: AppTheme.darkTheme,
        themeMode: ThemeMode.light,
        initialRoute: '/',
        routes: {
          '/': (_) => const SplashScreen(),
          '/landing': (_) => const LandingScreen(),
          '/login': (_) => const LoginScreen(),
          '/register': (_) => const RegisterScreen(),
          '/forgot-password': (_) => const ForgotPasswordScreen(),
          // Super Admin
          '/super-admin-dashboard': (_) => const SuperAdminDashboardScreen(),
          // Dairy Company Admin
          '/admin-dashboard': (_) => const AdminDashboardScreen(),
          // Dairy Owner
          '/owner-dashboard': (_) => const OwnerDashboardScreen(),
          '/add-collection': (_) => const AddCollectionScreen(),
          '/owner-collections': (_) => const OwnerCollectionsScreen(),
          '/record-payment': (_) => const RecordPaymentScreen(),
          '/owner-notifications': (_) => const OwnerNotificationsScreen(),
          // Farmer
          '/farmer-dashboard': (_) => const FarmerDashboardScreen(),
          '/farmer-notifications': (_) => const FarmerNotificationsScreen(),
        },
        onGenerateRoute: (settings) {
          // Farmer detail with parameter
          if (settings.name != null && settings.name!.startsWith('/farmer-detail/')) {
            final id = int.tryParse(settings.name!.split('/').last) ?? 0;
            return MaterialPageRoute(builder: (_) => FarmerDetailScreen(farmerId: id));
          }
          return null;
        },
      ),
    );
  }
}
