import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/farmer/cubit/farmer_cubit.dart';

class FarmerNotificationsScreen extends StatefulWidget {
  const FarmerNotificationsScreen({super.key});
  @override
  State<FarmerNotificationsScreen> createState() => _FarmerNotificationsScreenState();
}

class _FarmerNotificationsScreenState extends State<FarmerNotificationsScreen> {
  @override
  void initState() {
    super.initState();
    context.read<FarmerCubit>().loadNotifications();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: BlocBuilder<FarmerCubit, FarmerState>(builder: (ctx, state) {
        if (state is FarmerNotificationsLoaded) {
          if (state.notifications.isEmpty) return const EmptyState(icon: Icons.notifications_off, title: 'No notifications');
          return ListView.builder(itemCount: state.notifications.length, padding: const EdgeInsets.all(8),
            itemBuilder: (_, i) {
              final n = state.notifications[i];
              return Card(
                color: n.isRead ? null : AppColors.primary.withValues(alpha: 0.05),
                child: ListTile(
                  leading: Text(n.icon, style: const TextStyle(fontSize: 28)),
                  title: Text(n.message, style: GoogleFonts.inter(fontWeight: n.isRead ? FontWeight.w400 : FontWeight.w600, fontSize: 14)),
                  subtitle: Text(_formatTime(n.createdAt), style: GoogleFonts.inter(fontSize: 12, color: AppColors.textSecondaryLight)),
                  trailing: n.isRead ? null : Container(width: 10, height: 10,
                    decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle)),
                  onTap: () {
                    if (!n.isRead) { ctx.read<FarmerCubit>().markNotificationRead(n.id);
                      ctx.read<FarmerCubit>().loadNotifications(); }
                  },
                ));
            });
        }
        return const LoadingOverlay();
      }),
    );
  }

  String _formatTime(String? dt) {
    if (dt == null) return '';
    try { final d = DateTime.parse(dt); final diff = DateTime.now().difference(d);
      if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
      if (diff.inHours < 24) return '${diff.inHours}h ago';
      return '${diff.inDays}d ago';
    } catch (_) { return dt; }
  }
}
