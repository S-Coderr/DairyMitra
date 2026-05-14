import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/super_admin/cubit/super_admin_cubit.dart';
import 'package:dms_mobile/core/auth/token_manager.dart';

class SuperAdminDashboardScreen extends StatefulWidget {
  const SuperAdminDashboardScreen({super.key});
  @override
  State<SuperAdminDashboardScreen> createState() => _SuperAdminDashboardScreenState();
}

class _SuperAdminDashboardScreenState extends State<SuperAdminDashboardScreen> {
  int _currentIndex = 0;
  String _userName = '';

  @override
  void initState() {
    super.initState();
    _loadUserInfo();
    context.read<SuperAdminCubit>().loadStats();
  }

  Future<void> _loadUserInfo() async {
    final name = await TokenManager().getName();
    if (mounted) setState(() => _userName = name ?? 'Super Admin');
  }

  void _logout() async {
    await TokenManager().clearAll();
    if (mounted) Navigator.pushReplacementNamed(context, '/login');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Super Admin', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
        automaticallyImplyLeading: false,
        actions: [IconButton(icon: const Icon(Icons.logout), onPressed: _logout)],
      ),
      body: _buildBody(),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) { setState(() => _currentIndex = i);
          if (i == 0) context.read<SuperAdminCubit>().loadStats();
          if (i == 1) context.read<SuperAdminCubit>().loadPendingAdmins(); },
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_rounded), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.pending_actions), label: 'Approvals'),
          BottomNavigationBarItem(icon: Icon(Icons.business), label: 'Companies'),
        ],
      ),
    );
  }

  Widget _buildBody() {
    switch (_currentIndex) {
      case 0: return _dashboardTab();
      case 1: return _approvalsTab();
      case 2: return _companiesTab();
      default: return _dashboardTab();
    }
  }

  Widget _dashboardTab() {
    return BlocBuilder<SuperAdminCubit, SuperAdminState>(builder: (ctx, state) {
      return SingleChildScrollView(padding: const EdgeInsets.all(20), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Hello, $_userName 👋', style: GoogleFonts.inter(fontSize: 24, fontWeight: FontWeight.w700)),
        const SizedBox(height: 4),
        Text('System Overview', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
        const SizedBox(height: 24),
        if (state is SuperAdminStatsLoaded)
          GridView.count(crossAxisCount: 2, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 16, mainAxisSpacing: 16, childAspectRatio: 1.1,
            children: [
              StatCard(title: 'Companies', value: '${state.stats['totalCompanies'] ?? 0}', icon: Icons.business,
                gradient: AppColors.primaryGradient),
              StatCard(title: 'Admins', value: '${state.stats['totalAdmins'] ?? 0}', icon: Icons.admin_panel_settings,
                gradient: const LinearGradient(colors: [Color(0xFF1565C0), Color(0xFF42A5F5)])),
              StatCard(title: 'Owners', value: '${state.stats['totalOwners'] ?? 0}', icon: Icons.store,
                gradient: AppColors.goldGradient),
              StatCard(title: 'Farmers', value: '${state.stats['totalFarmers'] ?? 0}', icon: Icons.agriculture,
                gradient: const LinearGradient(colors: [Color(0xFF6A1B9A), Color(0xFFAB47BC)])),
            ])
        else if (state is SuperAdminLoading)
          const Center(child: CircularProgressIndicator())
        else
          GridView.count(crossAxisCount: 2, shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 16, mainAxisSpacing: 16, childAspectRatio: 1.1,
            children: [
              StatCard(title: 'Companies', value: '-', icon: Icons.business, gradient: AppColors.primaryGradient),
              StatCard(title: 'Admins', value: '-', icon: Icons.admin_panel_settings,
                gradient: const LinearGradient(colors: [Color(0xFF1565C0), Color(0xFF42A5F5)])),
              StatCard(title: 'Owners', value: '-', icon: Icons.store, gradient: AppColors.goldGradient),
              StatCard(title: 'Farmers', value: '-', icon: Icons.agriculture,
                gradient: const LinearGradient(colors: [Color(0xFF6A1B9A), Color(0xFFAB47BC)])),
            ]),
      ]));
    });
  }

  Widget _approvalsTab() {
    return BlocConsumer<SuperAdminCubit, SuperAdminState>(
      listener: (ctx, state) {
        if (state is SuperAdminApproved) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.success));
          ctx.read<SuperAdminCubit>().loadPendingAdmins();
        } else if (state is SuperAdminRejected) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Admin rejected'), backgroundColor: AppColors.warning));
          ctx.read<SuperAdminCubit>().loadPendingAdmins();
        } else if (state is SuperAdminError) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
        }
      },
      builder: (ctx, state) {
        if (state is SuperAdminLoading) return const LoadingOverlay();
        if (state is SuperAdminPendingAdminsLoaded) {
          if (state.pending.isEmpty) return const EmptyState(icon: Icons.check_circle, title: 'No pending approvals', subtitle: 'All company admin registrations have been processed');
          return ListView.builder(itemCount: state.pending.length, padding: const EdgeInsets.all(8), itemBuilder: (_, i) {
            final t = state.pending[i];
            return Card(child: Padding(padding: const EdgeInsets.all(16), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                  child: Text(t.name[0], style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary))),
                const SizedBox(width: 12),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(t.name, style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w700)),
                  Text(t.contactInfo, style: GoogleFonts.inter(color: AppColors.textSecondaryLight, fontSize: 13)),
                ])),
              ]),
              if (t.city != null) ...[const SizedBox(height: 8), Row(children: [const Icon(Icons.location_on, size: 16, color: AppColors.textSecondaryLight), const SizedBox(width: 4), Text('${t.city}${t.state != null ? ", ${t.state}" : ""}', style: GoogleFonts.inter(fontSize: 13, color: AppColors.textSecondaryLight))])],
              const SizedBox(height: 16),
              Row(children: [
                Expanded(child: OutlinedButton(onPressed: () => _showRejectDialog(t.id), style: OutlinedButton.styleFrom(foregroundColor: AppColors.error, side: const BorderSide(color: AppColors.error)), child: const Text('Reject'))),
                const SizedBox(width: 12),
                Expanded(child: ElevatedButton(onPressed: () => ctx.read<SuperAdminCubit>().approveAdmin(t.id), child: const Text('Approve'))),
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
      title: Text('Reject Admin', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
      content: TextField(controller: reasonCtrl, maxLines: 3, decoration: const InputDecoration(labelText: 'Reason', border: OutlineInputBorder())),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(onPressed: () { Navigator.pop(context); context.read<SuperAdminCubit>().rejectAdmin(tempId, reasonCtrl.text.trim()); },
          style: ElevatedButton.styleFrom(backgroundColor: AppColors.error), child: const Text('Reject')),
      ],
    ));
  }

  Widget _companiesTab() {
    return SingleChildScrollView(padding: const EdgeInsets.all(20), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('Create Company', style: GoogleFonts.inter(fontSize: 20, fontWeight: FontWeight.w700)),
      const SizedBox(height: 16),
      _CreateCompanyForm(onSubmit: (name, cities) => context.read<SuperAdminCubit>().createCompany(name: name, cities: cities)),
      const SizedBox(height: 24),
      BlocListener<SuperAdminCubit, SuperAdminState>(
        listener: (ctx, state) {
          if (state is SuperAdminCompanyCreated) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.success));
          }
        },
        child: const SizedBox.shrink(),
      ),
    ]));
  }
}

class _CreateCompanyForm extends StatefulWidget {
  final void Function(String name, List<Map<String, String>> cities) onSubmit;
  const _CreateCompanyForm({required this.onSubmit});
  @override
  State<_CreateCompanyForm> createState() => _CreateCompanyFormState();
}

class _CreateCompanyFormState extends State<_CreateCompanyForm> {
  final _nameCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _stateCtrl = TextEditingController();
  final List<Map<String, String>> _cities = [];

  @override
  void dispose() { _nameCtrl.dispose(); _cityCtrl.dispose(); _stateCtrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Container(padding: const EdgeInsets.all(20), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16),
      border: Border.all(color: AppColors.divider)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        TextFormField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Company Name *', prefixIcon: Icon(Icons.business))),
        const SizedBox(height: 16),
        Text('Cities', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
        const SizedBox(height: 8),
        Row(children: [
          Expanded(child: TextFormField(controller: _stateCtrl, decoration: const InputDecoration(labelText: 'State', contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8)))),
          const SizedBox(width: 8),
          Expanded(child: TextFormField(controller: _cityCtrl, decoration: const InputDecoration(labelText: 'City', contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8)))),
          IconButton(icon: const Icon(Icons.add_circle, color: AppColors.primary), onPressed: () {
            if (_cityCtrl.text.isNotEmpty) { setState(() { _cities.add({'state': _stateCtrl.text, 'city': _cityCtrl.text}); _cityCtrl.clear(); }); }
          }),
        ]),
        ..._cities.asMap().entries.map((e) => Chip(label: Text('${e.value['city']} (${e.value['state']})'),
          onDeleted: () => setState(() => _cities.removeAt(e.key)))),
        const SizedBox(height: 16),
        SizedBox(width: double.infinity, child: ElevatedButton(onPressed: () {
          if (_nameCtrl.text.isNotEmpty) { widget.onSubmit(_nameCtrl.text, _cities); _nameCtrl.clear(); setState(() => _cities.clear()); }
        }, child: const Text('Create Company'))),
      ]));
  }
}
