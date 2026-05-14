import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';

class OwnerCollectionsScreen extends StatefulWidget {
  const OwnerCollectionsScreen({super.key});
  @override
  State<OwnerCollectionsScreen> createState() => _OwnerCollectionsScreenState();
}

class _OwnerCollectionsScreenState extends State<OwnerCollectionsScreen> {
  int? _year;
  int? _month;

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _year = now.year;
    _month = now.month;
    _load();
  }

  void _load() => context.read<OwnerCubit>().loadCollections(year: _year, month: _month);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Milk Collections')),
      body: Column(children: [
        // Filter row
        Padding(padding: const EdgeInsets.all(16), child: Row(children: [
          Expanded(child: DropdownButtonFormField<int>(initialValue: _year, isExpanded: true,
            decoration: const InputDecoration(labelText: 'Year', contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8)),
            items: List.generate(7, (i) => 2020 + i).map((y) => DropdownMenuItem(value: y, child: Text('$y'))).toList(),
            onChanged: (v) { _year = v; _load(); })),
          const SizedBox(width: 12),
          Expanded(child: DropdownButtonFormField<int>(initialValue: _month, isExpanded: true,
            decoration: const InputDecoration(labelText: 'Month', contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8)),
            items: List.generate(12, (i) => i + 1).map((m) => DropdownMenuItem(value: m,
              child: Text(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]))).toList(),
            onChanged: (v) { _month = v; _load(); })),
        ])),
        Expanded(child: BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
          if (state is OwnerLoading) return const LoadingOverlay();
          if (state is OwnerCollectionsLoaded) {
            if (state.collections.isEmpty) return const EmptyState(icon: Icons.local_drink, title: 'No collections found');
            final total = state.collections.fold<double>(0, (s, c) => s + c.amount);
            return Column(children: [
              Container(margin: const EdgeInsets.symmetric(horizontal: 16), padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(gradient: AppColors.primaryGradient, borderRadius: BorderRadius.circular(12)),
                child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                  Text('Total: ${state.collections.length} entries', style: GoogleFonts.inter(color: Colors.white, fontWeight: FontWeight.w600)),
                  Text('₹${total.toStringAsFixed(2)}', style: GoogleFonts.inter(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 18)),
                ])),
              const SizedBox(height: 8),
              Expanded(child: ListView.builder(itemCount: state.collections.length, padding: const EdgeInsets.symmetric(horizontal: 8),
                itemBuilder: (_, i) {
                  final c = state.collections[i];
                  return Card(child: ListTile(
                    leading: Text(c.cattleType == 'cow' ? '🐄' : '🐃', style: const TextStyle(fontSize: 24)),
                    title: Text('${c.farmerName ?? "Farmer"} · ${c.quantityLiters}L', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
                    subtitle: Text('${c.collectionDate} · ${c.sessionDisplay} · Fat:${c.fat ?? "-"} SNF:${c.snf ?? "-"}'),
                    trailing: Text('₹${c.amount.toStringAsFixed(0)}', style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary)),
                  ));
                })),
            ]);
          }
          return const SizedBox.shrink();
        })),
      ]),
    );
  }
}
