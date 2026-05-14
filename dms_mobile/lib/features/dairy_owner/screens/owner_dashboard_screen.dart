import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';
import 'package:dms_mobile/core/auth/token_manager.dart';
import 'package:dms_mobile/core/sync/sync_manager.dart';

class OwnerDashboardScreen extends StatefulWidget {
  const OwnerDashboardScreen({super.key});
  @override
  State<OwnerDashboardScreen> createState() => _OwnerDashboardScreenState();
}

class _OwnerDashboardScreenState extends State<OwnerDashboardScreen> {
  int _currentIndex = 0;
  String _userName = '';
  int _unreadCount = 0;
  final _syncManager = SyncManager();

  @override
  void initState() {
    super.initState();
    _loadUserInfo();
    _syncManager.startListening();
    context.read<OwnerCubit>().loadNotifications();
    context.read<OwnerCubit>().loadPendingFarmers();
  }

  Future<void> _loadUserInfo() async {
    final name = await TokenManager().getName();
    if (mounted) setState(() => _userName = name ?? 'Owner');
  }

  @override
  void dispose() {
    _syncManager.stopListening();
    super.dispose();
  }

  void _logout() async {
    await TokenManager().clearAll();
    if (mounted) Navigator.pushReplacementNamed(context, '/login');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Dairy MS', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
        automaticallyImplyLeading: false,
        actions: [
          BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
            if (state is OwnerNotificationsLoaded) {
              _unreadCount = state.notifications.where((n) => !n.isRead).length;
            }
            return NotificationBadge(count: _unreadCount,
              onTap: () => Navigator.pushNamed(context, '/owner-notifications'));
          }),
          IconButton(icon: const Icon(Icons.logout), onPressed: _logout),
        ],
      ),
      body: _buildBody(),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) => setState(() => _currentIndex = i),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_rounded), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.people_rounded), label: 'Farmers'),
          BottomNavigationBarItem(icon: Icon(Icons.payments_rounded), label: 'Payments'),
          BottomNavigationBarItem(icon: Icon(Icons.bar_chart_rounded), label: 'Reports'),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.pushNamed(context, '/add-collection'),
        icon: const Icon(Icons.add_rounded),
        label: Text('Collect', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
      ),
    );
  }

  Widget _buildBody() {
    switch (_currentIndex) {
      case 0: return _dashboardTab();
      case 1: return _farmersTab();
      case 2: return _paymentsTab();
      case 3: return _reportsTab();
      default: return _dashboardTab();
    }
  }

  Widget _dashboardTab() {
    return RefreshIndicator(
      onRefresh: () async {
        context.read<OwnerCubit>().loadNotifications();
        context.read<OwnerCubit>().loadPendingFarmers();
      },
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          // Greeting
          Text('Hello, $_userName 👋', style: GoogleFonts.inter(fontSize: 24, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('Manage your dairy operations', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
          const SizedBox(height: 24),
          // Pending sync banner
          if (_syncManager.pendingCount > 0)
            Container(
              padding: const EdgeInsets.all(16),
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(color: AppColors.warning.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.warning.withValues(alpha: 0.3))),
              child: Row(children: [
                const Icon(Icons.cloud_off, color: AppColors.warning),
                const SizedBox(width: 12),
                Expanded(child: Text('${_syncManager.pendingCount} entries pending sync',
                  style: GoogleFonts.inter(fontWeight: FontWeight.w600, color: AppColors.warning))),
              ]),
            ),
          // Quick actions
          GridView.count(
            crossAxisCount: 2, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 16, mainAxisSpacing: 16, childAspectRatio: 1.1,
            children: [
              StatCard(title: 'Add Collection', value: '🥛', icon: Icons.add_circle,
                gradient: AppColors.primaryGradient, onTap: () => Navigator.pushNamed(context, '/add-collection')),
              StatCard(title: 'My Farmers', value: '👥', icon: Icons.people,
                gradient: const LinearGradient(colors: [Color(0xFF1565C0), Color(0xFF42A5F5)]),
                onTap: () => setState(() => _currentIndex = 1)),
              StatCard(title: 'Payments', value: '💰', icon: Icons.payments,
                gradient: AppColors.goldGradient, onTap: () => Navigator.pushNamed(context, '/record-payment')),
              StatCard(title: 'Approvals', value: '📋', icon: Icons.pending_actions,
                gradient: const LinearGradient(colors: [Color(0xFF6A1B9A), Color(0xFFAB47BC)]),
                onTap: () => Navigator.pushNamed(context, '/pending-farmers')),
            ],
          ),
          const SizedBox(height: 24),
          // Pending approvals preview
          BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
            if (state is OwnerPendingFarmersLoaded && state.pending.isNotEmpty) {
              return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Text('Pending Approvals', style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.w700)),
                  const Spacer(),
                  TextButton(onPressed: () => Navigator.pushNamed(context, '/pending-farmers'),
                    child: Text('View All (${state.pending.length})')),
                ]),
                const SizedBox(height: 8),
                ...state.pending.take(3).map((t) => Card(
                  child: ListTile(
                    leading: CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                      child: const Icon(Icons.person_add, color: AppColors.primary)),
                    title: Text(t.name, style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
                    subtitle: Text(t.contactInfo),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => Navigator.pushNamed(context, '/pending-farmers'),
                  ),
                )),
              ]);
            }
            return const SizedBox.shrink();
          }),
        ]),
      ),
    );
  }

  Widget _farmersTab() {
    return Column(children: [
      Padding(
        padding: const EdgeInsets.all(16),
        child: Row(children: [
          Expanded(child: Text('Farmers', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700))),
          TextButton.icon(icon: const Icon(Icons.pending_actions, size: 18),
            label: const Text('Pending'),
            onPressed: () => Navigator.pushNamed(context, '/pending-farmers')),
        ]),
      ),
      Expanded(child: _FarmerListView()),
    ]);
  }

  Widget _paymentsTab() {
    context.read<OwnerCubit>().loadPayments();
    return Column(children: [
      Padding(
        padding: const EdgeInsets.all(16),
        child: Row(children: [
          Expanded(child: Text('Payment History', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700))),
          ElevatedButton.icon(icon: const Icon(Icons.add, size: 18), label: const Text('Record'),
            onPressed: () => Navigator.pushNamed(context, '/record-payment')),
        ]),
      ),
      Expanded(child: BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
        if (state is OwnerLoading) return const LoadingOverlay();
        if (state is OwnerPaymentsLoaded) {
          if (state.payments.isEmpty) return const EmptyState(icon: Icons.payments, title: 'No payments yet');
          return ListView.builder(itemCount: state.payments.length, padding: const EdgeInsets.symmetric(horizontal: 8),
            itemBuilder: (_, i) {
              final p = state.payments[i];
              return Card(child: ListTile(
                leading: CircleAvatar(backgroundColor: AppColors.success.withValues(alpha: 0.1),
                  child: const Icon(Icons.payments, color: AppColors.success)),
                title: Text(p.farmerName ?? 'Farmer #${p.farmerId}', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
                subtitle: Text('${p.paymentDate} · ${p.modeDisplay}'),
                trailing: Text('₹${p.amount.toStringAsFixed(2)}', style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary, fontSize: 16)),
              ));
            });
        }
        return const SizedBox.shrink();
      })),
    ]);
  }

  Widget _reportsTab() {
    return Center(
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        ElevatedButton.icon(icon: const Icon(Icons.list_alt), label: const Text('View Collections'),
          onPressed: () => Navigator.pushNamed(context, '/owner-collections')),
        const SizedBox(height: 16),
        OutlinedButton.icon(icon: const Icon(Icons.download), label: const Text('Export CSV'),
          onPressed: () { /* TODO: implement CSV download */ }),
      ]),
    );
  }
}

class _FarmerListView extends StatefulWidget {
  @override
  State<_FarmerListView> createState() => _FarmerListViewState();
}

class _FarmerListViewState extends State<_FarmerListView> {
  @override
  void initState() {
    super.initState();
    context.read<OwnerCubit>().loadFarmers(active: true);
  }

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
      if (state is OwnerLoading) return const LoadingOverlay();
      if (state is OwnerFarmersLoaded) {
        if (state.farmers.isEmpty) return const EmptyState(icon: Icons.people, title: 'No farmers yet');
        return ListView.builder(itemCount: state.farmers.length, padding: const EdgeInsets.symmetric(horizontal: 8),
          itemBuilder: (_, i) {
            final f = state.farmers[i];
            return Card(child: ListTile(
              leading: CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                child: Text(f.name.isNotEmpty ? f.name[0].toUpperCase() : '?',
                  style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary))),
              title: Text(f.name, style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
              subtitle: Text('${f.farmerCode ?? ""} · ${f.cattleSummary}'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => Navigator.pushNamed(context, '/farmer-detail', arguments: f.id),
            ));
          });
      }
      return const SizedBox.shrink();
    });
  }
}
