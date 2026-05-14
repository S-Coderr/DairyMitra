import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';

class PendingFarmersScreen extends StatefulWidget {
  const PendingFarmersScreen({super.key});
  @override
  State<PendingFarmersScreen> createState() => _PendingFarmersScreenState();
}

class _PendingFarmersScreenState extends State<PendingFarmersScreen> {
  @override
  void initState() {
    super.initState();
    context.read<OwnerCubit>().loadPendingFarmers();
  }

  void _showRejectDialog(int tempId) {
    final reasonCtrl = TextEditingController();
    showDialog(context: context, builder: (_) => AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      title: Text('Reject Farmer', style: GoogleFonts.inter(fontWeight: FontWeight.w700)),
      content: TextField(controller: reasonCtrl, maxLines: 3,
        decoration: const InputDecoration(labelText: 'Reason for rejection', border: OutlineInputBorder())),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(onPressed: () {
          Navigator.pop(context);
          context.read<OwnerCubit>().rejectFarmer(tempId, reasonCtrl.text.trim());
        }, style: ElevatedButton.styleFrom(backgroundColor: AppColors.error),
          child: const Text('Reject')),
      ],
    ));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pending Approvals')),
      body: BlocConsumer<OwnerCubit, OwnerState>(
        listener: (ctx, state) {
          if (state is OwnerFarmerApproved) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message), backgroundColor: AppColors.success));
            ctx.read<OwnerCubit>().loadPendingFarmers();
          } else if (state is OwnerFarmerRejected) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Farmer rejected'), backgroundColor: AppColors.warning));
            ctx.read<OwnerCubit>().loadPendingFarmers();
          } else if (state is OwnerError) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
          }
        },
        builder: (ctx, state) {
          if (state is OwnerLoading) return const LoadingOverlay();
          if (state is OwnerPendingFarmersLoaded) {
            if (state.pending.isEmpty) return const EmptyState(icon: Icons.check_circle, title: 'No pending approvals', subtitle: 'All farmer registrations have been processed');
            return ListView.builder(itemCount: state.pending.length, padding: const EdgeInsets.all(8),
              itemBuilder: (_, i) {
                final t = state.pending[i];
                return Card(child: Padding(padding: const EdgeInsets.all(16), child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                        child: Text(t.name[0], style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppColors.primary))),
                      const SizedBox(width: 12),
                      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(t.name, style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w700)),
                        Text(t.contactInfo, style: GoogleFonts.inter(color: AppColors.textSecondaryLight, fontSize: 13)),
                      ])),
                    ]),
                    const SizedBox(height: 12),
                    if (t.city != null) _infoRow(Icons.location_on, t.city!),
                    if (t.cattleDetails != null) _infoRow(Icons.pets, t.cattleDetails!),
                    const SizedBox(height: 16),
                    Row(children: [
                      Expanded(child: OutlinedButton.icon(
                        icon: const Icon(Icons.close, size: 18),
                        label: const Text('Reject'),
                        onPressed: () => _showRejectDialog(t.id),
                        style: OutlinedButton.styleFrom(foregroundColor: AppColors.error, side: const BorderSide(color: AppColors.error)))),
                      const SizedBox(width: 12),
                      Expanded(child: ElevatedButton.icon(
                        icon: const Icon(Icons.check, size: 18),
                        label: const Text('Approve'),
                        onPressed: () => ctx.read<OwnerCubit>().approveFarmer(t.id))),
                    ]),
                  ],
                )));
              });
          }
          return const SizedBox.shrink();
        },
      ),
    );
  }

  Widget _infoRow(IconData icon, String text) {
    return Padding(padding: const EdgeInsets.only(bottom: 4),
      child: Row(children: [
        Icon(icon, size: 16, color: AppColors.textSecondaryLight),
        const SizedBox(width: 8),
        Expanded(child: Text(text, style: GoogleFonts.inter(fontSize: 13, color: AppColors.textSecondaryLight))),
      ]));
  }
}
