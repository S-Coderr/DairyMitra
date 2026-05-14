import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_company_admin/cubit/admin_cubit.dart';
import 'package:dms_mobile/core/auth/token_manager.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});
  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  int _currentIndex = 0;
  String _userName = '';

  @override
  void initState() {
    super.initState();
    _loadUserInfo();
    context.read<AdminCubit>().loadPendingOwners();
  }

  Future<void> _loadUserInfo() async {
    final name = await TokenManager().getName();
    if (mounted) setState(() => _userName = name ?? 'Admin');
  }

  void _logout() async {
    await TokenManager().clearAll();
    if (mounted) Navigator.pushReplacementNamed(context, '/login');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Company Admin', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
        automaticallyImplyLeading: false,
        actions: [IconButton(icon: const Icon(Icons.logout), onPressed: _logout)],
      ),
      body: _buildBody(),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) { setState(() => _currentIndex = i); if (i == 1) context.read<AdminCubit>().loadPendingOwners(); if (i == 2) context.read<AdminCubit>().loadPrices(); },
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_rounded), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.pending_actions), label: 'Approvals'),
          BottomNavigationBarItem(icon: Icon(Icons.price_change), label: 'Prices'),
        ],
      ),
    );
  }

  Widget _buildBody() {
    switch (_currentIndex) {
      case 0: return _dashboardTab();
      case 1: return _approvalsTab();
      case 2: return _pricesTab();
      default: return _dashboardTab();
    }
  }

  Widget _dashboardTab() {
    return SingleChildScrollView(padding: const EdgeInsets.all(20), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('Hello, $_userName 👋', style: GoogleFonts.inter(fontSize: 24, fontWeight: FontWeight.w700)),
      const SizedBox(height: 4),
      Text('Manage your dairy company', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
      const SizedBox(height: 24),
      GridView.count(crossAxisCount: 2, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
        crossAxisSpacing: 16, mainAxisSpacing: 16, childAspectRatio: 1.1,
        children: [
          StatCard(title: 'Pending Owners', value: '📋', icon: Icons.pending_actions,
            gradient: const LinearGradient(colors: [Color(0xFF6A1B9A), Color(0xFFAB47BC)]),
            onTap: () => setState(() => _currentIndex = 1)),
          StatCard(title: 'Set Prices', value: '💰', icon: Icons.price_change,
            gradient: AppColors.goldGradient,
            onTap: () => setState(() => _currentIndex = 2)),
          StatCard(title: 'Notifications', value: '🔔', icon: Icons.notifications,
            gradient: const LinearGradient(colors: [Color(0xFF1565C0), Color(0xFF42A5F5)]),
            onTap: () => context.read<AdminCubit>().loadNotifications()),
          StatCard(title: 'Company Stats', value: '📊', icon: Icons.analytics,
            gradient: AppColors.primaryGradient,
            onTap: () {}),
        ]),
    ]));
  }

  Widget _approvalsTab() {
    return BlocConsumer<AdminCubit, AdminState>(
      listener: (ctx, state) {
        if (state is AdminOwnerApproved) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.success));
          ctx.read<AdminCubit>().loadPendingOwners();
        } else if (state is AdminOwnerRejected) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Owner rejected'), backgroundColor: AppColors.warning));
          ctx.read<AdminCubit>().loadPendingOwners();
        } else if (state is AdminError) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
        }
      },
      builder: (ctx, state) {
        if (state is AdminLoading) return const LoadingOverlay();
        if (state is AdminPendingOwnersLoaded) {
          if (state.pending.isEmpty) return const EmptyState(icon: Icons.check_circle, title: 'No pending approvals');
          return ListView.builder(itemCount: state.pending.length, padding: const EdgeInsets.all(8), itemBuilder: (_, i) {
            final t = state.pending[i];
            return Card(child: Padding(padding: const EdgeInsets.all(16), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                  child: Text(t.name[0], style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary))),
                const SizedBox(width: 12),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(t.name, style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w700)),
                  Text('${t.contactInfo} · ${t.dairyName ?? ""}', style: GoogleFonts.inter(color: AppColors.textSecondaryLight, fontSize: 13)),
                ])),
              ]),
              const SizedBox(height: 12),
              if (t.city != null) Row(children: [const Icon(Icons.location_on, size: 16, color: AppColors.textSecondaryLight), const SizedBox(width: 4), Text(t.city!, style: GoogleFonts.inter(fontSize: 13, color: AppColors.textSecondaryLight))]),
              const SizedBox(height: 12),
              Row(children: [
                Expanded(child: OutlinedButton(onPressed: () => _showRejectDialog(t.id), style: OutlinedButton.styleFrom(foregroundColor: AppColors.error, side: const BorderSide(color: AppColors.error)),
                  child: const Text('Reject'))),
                const SizedBox(width: 12),
                Expanded(child: ElevatedButton(onPressed: () => ctx.read<AdminCubit>().approveOwner(t.id), child: const Text('Approve'))),
              ]),
            ])));
          });
        }
        return const SizedBox.shrink();
      },
    );
  }

  void _showRejectDialog(int tempId) {
    final reasonCtrl = TextEditingController();
    showDialog(context: context, builder: (_) => AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      title: Text('Reject Owner', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
      content: TextField(controller: reasonCtrl, maxLines: 3, decoration: const InputDecoration(labelText: 'Reason', border: OutlineInputBorder())),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(onPressed: () { Navigator.pop(context); context.read<AdminCubit>().rejectOwner(tempId, reasonCtrl.text.trim()); },
          style: ElevatedButton.styleFrom(backgroundColor: AppColors.error), child: const Text('Reject')),
      ],
    ));
  }

  Widget _pricesTab() {
    return BlocConsumer<AdminCubit, AdminState>(
      listener: (ctx, state) {
        if (state is AdminPriceSet) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.success));
          ctx.read<AdminCubit>().loadPrices();
        } else if (state is AdminError) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
        }
      },
      builder: (ctx, state) {
        return SingleChildScrollView(padding: const EdgeInsets.all(20), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Set Milk Prices', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Text('Fat & SNF rate per kg for farmers', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
          const SizedBox(height: 24),
          _PriceSetCard(cattleType: 'cow', label: '🐄 Cow', onSubmit: (fat, snf) => ctx.read<AdminCubit>().setPrice(cattleType: 'cow', fatPrice: fat, snfPrice: snf)),
          const SizedBox(height: 16),
          _PriceSetCard(cattleType: 'buffalo', label: '🐃 Buffalo', onSubmit: (fat, snf) => ctx.read<AdminCubit>().setPrice(cattleType: 'buffalo', fatPrice: fat, snfPrice: snf)),
          const SizedBox(height: 24),
          if (state is AdminPricesLoaded) ...[
            Text('Price History', style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.w700)),
            const SizedBox(height: 12),
            ...state.prices.map((p) => Card(child: ListTile(
              leading: Text(p.cattleDisplay, style: const TextStyle(fontSize: 24)),
              title: Text('Fat: ₹${p.fatPricePerKg}/kg · SNF: ₹${p.snfPricePerKg}/kg', style: GoogleFonts.inter(fontWeight: FontWeight.w600, fontSize: 13)),
              subtitle: Text('From: ${p.effectiveFrom}${p.effectiveTo != null ? "\nTo: ${p.effectiveTo}" : " (Active)"}', style: GoogleFonts.inter(fontSize: 12)),
              trailing: p.isActive ? Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(color: AppColors.success, borderRadius: BorderRadius.circular(8)),
                child: Text('Active', style: GoogleFonts.inter(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600))) : null,
            ))),
          ],
        ]));
      },
    );
  }
}

class _PriceSetCard extends StatefulWidget {
  final String cattleType;
  final String label;
  final void Function(double fat, double snf) onSubmit;
  const _PriceSetCard({required this.cattleType, required this.label, required this.onSubmit});
  @override
  State<_PriceSetCard> createState() => _PriceSetCardState();
}

class _PriceSetCardState extends State<_PriceSetCard> {
  final _fatCtrl = TextEditingController();
  final _snfCtrl = TextEditingController();

  @override
  void dispose() { _fatCtrl.dispose(); _snfCtrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Container(padding: const EdgeInsets.all(20), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16),
      border: Border.all(color: AppColors.divider), boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 8)]),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(widget.label, style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.w700)),
        const SizedBox(height: 16),
        Row(children: [
          Expanded(child: TextFormField(controller: _fatCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Fat Price/kg (₹)'))),
          const SizedBox(width: 12),
          Expanded(child: TextFormField(controller: _snfCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'SNF Price/kg (₹)'))),
        ]),
        const SizedBox(height: 16),
        SizedBox(width: double.infinity, child: ElevatedButton(
          onPressed: () {
            final fat = double.tryParse(_fatCtrl.text);
            final snf = double.tryParse(_snfCtrl.text);
            if (fat != null && snf != null) { widget.onSubmit(fat, snf); _fatCtrl.clear(); _snfCtrl.clear(); }
            else { ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Enter valid prices'))); }
          },
          child: Text('Set ${widget.label} Price'))),
      ]));
  }
}
