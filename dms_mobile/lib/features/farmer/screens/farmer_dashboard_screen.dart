import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/farmer/cubit/farmer_cubit.dart';
import 'package:dms_mobile/core/auth/token_manager.dart';

class FarmerDashboardScreen extends StatefulWidget {
  const FarmerDashboardScreen({super.key});
  @override
  State<FarmerDashboardScreen> createState() => _FarmerDashboardScreenState();
}

class _FarmerDashboardScreenState extends State<FarmerDashboardScreen> {
  int _currentIndex = 0;
  String _userName = '';
  int _unreadCount = 0;

  @override
  void initState() {
    super.initState();
    _loadUserInfo();
    context.read<FarmerCubit>().loadNotifications();
  }

  Future<void> _loadUserInfo() async {
    final name = await TokenManager().getName();
    if (mounted) setState(() => _userName = name ?? 'Farmer');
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
          BlocBuilder<FarmerCubit, FarmerState>(builder: (ctx, state) {
            if (state is FarmerNotificationsLoaded) {
              _unreadCount = state.notifications.where((n) => !n.isRead).length;
            }
            return NotificationBadge(count: _unreadCount,
              onTap: () => Navigator.pushNamed(context, '/farmer-notifications'));
          }),
          IconButton(icon: const Icon(Icons.logout), onPressed: _logout),
        ],
      ),
      body: _buildBody(),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) { setState(() => _currentIndex = i); _onTabChanged(i); },
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_rounded), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.local_drink_rounded), label: 'Milk'),
          BottomNavigationBarItem(icon: Icon(Icons.payments_rounded), label: 'Payments'),
        ],
      ),
    );
  }

  void _onTabChanged(int i) {
    if (i == 1) context.read<FarmerCubit>().loadCollections();
    if (i == 2) context.read<FarmerCubit>().loadPayments();
  }

  Widget _buildBody() {
    switch (_currentIndex) {
      case 0: return _homeTab();
      case 1: return _milkTab();
      case 2: return _paymentsTab();
      default: return _homeTab();
    }
  }

  Widget _homeTab() {
    return SingleChildScrollView(padding: const EdgeInsets.all(20), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('Hello, $_userName 👋', style: GoogleFonts.inter(fontSize: 24, fontWeight: FontWeight.w700)),
      const SizedBox(height: 4),
      Text('Your dairy at a glance', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
      const SizedBox(height: 24),
      GridView.count(crossAxisCount: 2, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
        crossAxisSpacing: 16, mainAxisSpacing: 16, childAspectRatio: 1.1,
        children: [
          StatCard(title: 'Milk History', value: '🥛', icon: Icons.local_drink,
            gradient: AppColors.primaryGradient, onTap: () => setState(() => _currentIndex = 1)),
          StatCard(title: 'Payments', value: '💰', icon: Icons.payments,
            gradient: AppColors.goldGradient, onTap: () => setState(() => _currentIndex = 2)),
          StatCard(title: 'Prices', value: '📊', icon: Icons.price_change,
            gradient: const LinearGradient(colors: [Color(0xFF1565C0), Color(0xFF42A5F5)]),
            onTap: () => _showPricesModal()),
          StatCard(title: 'Notifications', value: '🔔', icon: Icons.notifications,
            gradient: const LinearGradient(colors: [Color(0xFF6A1B9A), Color(0xFFAB47BC)]),
            onTap: () => Navigator.pushNamed(context, '/farmer-notifications')),
        ]),
    ]));
  }

  Widget _milkTab() {
    return Column(children: [
      // Filter chips
      Padding(padding: const EdgeInsets.all(16), child: Row(children: [
        Text('Milk History', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700)),
        const Spacer(),
        IconButton(icon: const Icon(Icons.info_outline, color: AppColors.primary),
          onPressed: _showPricesModal, tooltip: 'Price Info'),
      ])),
      Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Row(children: [
        _filterChip('All', null), const SizedBox(width: 8),
        _filterChip('🐄 Cow', 'cow'), const SizedBox(width: 8),
        _filterChip('🐃 Buffalo', 'buffalo'),
      ])),
      const SizedBox(height: 8),
      Expanded(child: BlocBuilder<FarmerCubit, FarmerState>(builder: (ctx, state) {
        if (state is FarmerLoading) return const LoadingOverlay();
        if (state is FarmerCollectionsLoaded) {
          if (state.collections.isEmpty) return const EmptyState(icon: Icons.local_drink, title: 'No milk collections yet');
          return ListView.builder(itemCount: state.collections.length, padding: const EdgeInsets.symmetric(horizontal: 8),
            itemBuilder: (_, i) {
              final c = state.collections[i];
              return Card(child: ListTile(
                leading: Text(c.cattleType == 'cow' ? '🐄' : '🐃', style: const TextStyle(fontSize: 24)),
                title: Text('${c.quantityLiters}L · ${c.sessionDisplay}', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
                subtitle: Text('${c.collectionDate} · Fat:${c.fat ?? "-"} SNF:${c.snf ?? "-"}'),
                trailing: Text('₹${c.amount.toStringAsFixed(2)}', style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary)),
              ));
            });
        }
        return const SizedBox.shrink();
      })),
    ]);
  }

  String? _activeCattleFilter;

  Widget _filterChip(String label, String? cattleType) {
    final selected = _activeCattleFilter == cattleType;
    return ChoiceChip(label: Text(label), selected: selected, onSelected: (_) {
      setState(() => _activeCattleFilter = cattleType);
      context.read<FarmerCubit>().loadCollections(cattleType: cattleType);
    });
  }

  Widget _paymentsTab() {
    return Column(children: [
      Padding(padding: const EdgeInsets.all(16),
        child: Text('Payment History', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700))),
      Expanded(child: BlocBuilder<FarmerCubit, FarmerState>(builder: (ctx, state) {
        if (state is FarmerLoading) return const LoadingOverlay();
        if (state is FarmerPaymentsLoaded) {
          if (state.payments.isEmpty) return const EmptyState(icon: Icons.payments, title: 'No payments received');
          return ListView.builder(itemCount: state.payments.length, padding: const EdgeInsets.symmetric(horizontal: 8),
            itemBuilder: (_, i) {
              final p = state.payments[i];
              return Card(child: ListTile(
                leading: CircleAvatar(backgroundColor: AppColors.success.withValues(alpha: 0.1),
                  child: const Icon(Icons.payments, color: AppColors.success)),
                title: Text('₹${p.amount.toStringAsFixed(2)}', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
                subtitle: Text('${p.paymentDate} · ${p.modeDisplay}'),
              ));
            });
        }
        return const SizedBox.shrink();
      })),
    ]);
  }

  void _showPricesModal() {
    context.read<FarmerCubit>().loadPrices();
    showModalBottomSheet(context: context, isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (_) => BlocProvider.value(value: context.read<FarmerCubit>(),
        child: DraggableScrollableSheet(initialChildSize: 0.6, maxChildSize: 0.9, minChildSize: 0.3,
          expand: false,
          builder: (_, controller) => Padding(padding: const EdgeInsets.all(20),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Center(child: Container(width: 40, height: 4, margin: const EdgeInsets.only(bottom: 16),
                decoration: BoxDecoration(color: Colors.grey.shade300, borderRadius: BorderRadius.circular(2)))),
              Text('Milk Prices', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700)),
              const SizedBox(height: 4),
              Text('Fat & SNF rates per kg', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
              const SizedBox(height: 16),
              Expanded(child: BlocBuilder<FarmerCubit, FarmerState>(builder: (ctx, state) {
                if (state is FarmerPricesLoaded) {
                  if (state.prices.isEmpty) return const Center(child: Text('No prices set'));
                  return ListView.builder(controller: controller, itemCount: state.prices.length,
                    itemBuilder: (_, i) {
                      final p = state.prices[i];
                      return Card(
                        color: p.isActive ? AppColors.primary.withValues(alpha: 0.05) : null,
                        child: ListTile(
                          leading: Text(p.cattleDisplay, style: const TextStyle(fontSize: 24)),
                          title: Text('Fat: ₹${p.fatPricePerKg}/kg · SNF: ₹${p.snfPricePerKg}/kg',
                            style: GoogleFonts.inter(fontWeight: FontWeight.w600, fontSize: 13)),
                          subtitle: Text('From: ${p.effectiveFrom}${p.effectiveTo != null ? "\nTo: ${p.effectiveTo}" : " (Active)"}',
                            style: GoogleFonts.inter(fontSize: 12)),
                          trailing: p.isActive ? Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(color: AppColors.success, borderRadius: BorderRadius.circular(8)),
                            child: Text('Active', style: GoogleFonts.inter(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600))) : null,
                        ));
                    });
                }
                return const LoadingOverlay();
              })),
            ])))));
  }
}
