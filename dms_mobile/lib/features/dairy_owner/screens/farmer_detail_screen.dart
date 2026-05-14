import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';

class FarmerDetailScreen extends StatefulWidget {
  final int farmerId;
  const FarmerDetailScreen({super.key, required this.farmerId});
  @override
  State<FarmerDetailScreen> createState() => _FarmerDetailScreenState();
}

class _FarmerDetailScreenState extends State<FarmerDetailScreen> with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 2, vsync: this);
    context.read<OwnerCubit>().loadFarmerProfile(widget.farmerId);
  }

  @override
  void dispose() { _tabCtrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Farmer Details')),
      body: BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
        if (state is OwnerLoading) return const LoadingOverlay();
        if (state is OwnerFarmerProfileLoaded) {
          final f = state.farmer;
          return Column(children: [
            // Profile header
            Container(
              width: double.infinity, padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(gradient: AppColors.darkGradient),
              child: Column(children: [
                CircleAvatar(radius: 36, backgroundColor: Colors.white.withValues(alpha: 0.2),
                  child: Text(f.name[0], style: GoogleFonts.inter(fontSize: 28, fontWeight: FontWeight.w700, color: Colors.white))),
                const SizedBox(height: 12),
                Text(f.name, style: GoogleFonts.inter(fontSize: 22, fontWeight: FontWeight.w700, color: Colors.white)),
                Text(f.farmerCode ?? '', style: GoogleFonts.inter(color: Colors.white70)),
                const SizedBox(height: 8),
                Text(f.cattleSummary, style: GoogleFonts.inter(color: Colors.white.withValues(alpha: 0.9))),
                if (f.city != null) ...[
                  const SizedBox(height: 4),
                  Text('📍 ${f.city}', style: GoogleFonts.inter(color: Colors.white70, fontSize: 13)),
                ],
              ]),
            ),
            TabBar(controller: _tabCtrl, labelColor: AppColors.primary, unselectedLabelColor: AppColors.textSecondaryLight,
              indicatorColor: AppColors.primary,
              tabs: [
                Tab(text: 'Milk History (${state.collections.length})'),
                Tab(text: 'Payments (${state.payments.length})'),
              ]),
            Expanded(child: TabBarView(controller: _tabCtrl, children: [
              // Milk history
              state.collections.isEmpty
                ? const EmptyState(icon: Icons.local_drink, title: 'No collections')
                : ListView.builder(itemCount: state.collections.length, padding: const EdgeInsets.all(8),
                    itemBuilder: (_, i) {
                      final c = state.collections[i];
                      return Card(child: ListTile(
                        leading: CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                          child: Text(c.cattleType == 'cow' ? '🐄' : '🐃', style: const TextStyle(fontSize: 20))),
                        title: Text('${c.quantityLiters}L · ${c.sessionDisplay}', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
                        subtitle: Text('${c.collectionDate} · Fat: ${c.fat ?? "-"} · SNF: ${c.snf ?? "-"}'),
                        trailing: Text('₹${c.amount.toStringAsFixed(2)}', style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary)),
                      ));
                    }),
              // Payments
              state.payments.isEmpty
                ? const EmptyState(icon: Icons.payments, title: 'No payments')
                : ListView.builder(itemCount: state.payments.length, padding: const EdgeInsets.all(8),
                    itemBuilder: (_, i) {
                      final p = state.payments[i];
                      return Card(child: ListTile(
                        leading: CircleAvatar(backgroundColor: AppColors.success.withValues(alpha: 0.1),
                          child: const Icon(Icons.payments, color: AppColors.success)),
                        title: Text('₹${p.amount.toStringAsFixed(2)}', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
                        subtitle: Text('${p.paymentDate} · ${p.modeDisplay}'),
                      ));
                    }),
            ])),
          ]);
        }
        if (state is OwnerError) return EmptyState(icon: Icons.error, title: 'Error', subtitle: state.message);
        return const SizedBox.shrink();
      }),
    );
  }
}
