import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';
import 'package:dms_mobile/models/farmer.dart';

class AddCollectionScreen extends StatefulWidget {
  const AddCollectionScreen({super.key});
  @override
  State<AddCollectionScreen> createState() => _AddCollectionScreenState();
}

class _AddCollectionScreenState extends State<AddCollectionScreen> {
  final _formKey = GlobalKey<FormState>();
  final _searchCtrl = TextEditingController();
  Timer? _debounce;
  Farmer? _selectedFarmer;
  DateTime _date = DateTime.now();
  String _session = 'morning';
  final List<_CattleEntry> _entries = [_CattleEntry()];
  List<Farmer> _searchResults = [];
  bool _showResults = false;

  @override
  void dispose() {
    _searchCtrl.dispose();
    _debounce?.cancel();
    super.dispose();
  }

  void _onSearchChanged(String q) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 400), () {
      if (q.length >= 2) {
        context.read<OwnerCubit>().searchFarmers(q);
      } else {
        setState(() { _searchResults = []; _showResults = false; });
      }
    });
  }

  void _selectFarmer(Farmer f) {
    setState(() {
      _selectedFarmer = f;
      _searchCtrl.text = '${f.name} (${f.farmerCode ?? ""})';
      _showResults = false;
      // Auto-set cattle entries based on farmer's cattle
      _entries.clear();
      if (f.hasCow) _entries.add(_CattleEntry(cattleType: 'cow'));
      if (f.hasBuffalo) _entries.add(_CattleEntry(cattleType: 'buffalo'));
      if (_entries.isEmpty) _entries.add(_CattleEntry());
    });
  }

  void _submit() {
    if (!_formKey.currentState!.validate() || _selectedFarmer == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a farmer and fill all fields')));
      return;
    }
    final entries = _entries.map((e) => <String, dynamic>{
      'cattleType': e.cattleType,
      'quantityLiters': double.tryParse(e.qtyCtrl.text) ?? 0,
      'fat': double.tryParse(e.fatCtrl.text) ?? 0,
      'snf': double.tryParse(e.snfCtrl.text) ?? 0,
      'waterQty': double.tryParse(e.waterCtrl.text) ?? 0,
    }).toList();
    final dateStr = DateFormat('yyyy-MM-dd').format(_date);

    context.read<OwnerCubit>().submitMilkCollection(
      farmerId: _selectedFarmer!.id, collectionDate: dateStr,
      session: _session, entries: entries);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Add Milk Collection')),
      body: BlocListener<OwnerCubit, OwnerState>(
        listener: (ctx, state) {
          if (state is OwnerFarmerSearchResult) {
            setState(() { _searchResults = state.results; _showResults = state.results.isNotEmpty; });
          } else if (state is OwnerCollectionSubmitted) {
            showDialog(context: context, builder: (_) => ResultDialog(
              isSuccess: true, title: 'Collection Saved!',
              message: 'Farmer has been notified.',
              extra: '₹${state.totalAmount.toStringAsFixed(2)}'));
          } else if (state is OwnerError) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
          }
        },
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Form(key: _formKey, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            // Farmer search
            Text('Select Farmer', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            TextFormField(controller: _searchCtrl,
              decoration: InputDecoration(labelText: 'Search farmer name or code',
                prefixIcon: const Icon(Icons.search), filled: true, fillColor: Colors.grey.shade50,
                suffixIcon: _selectedFarmer != null ? IconButton(icon: const Icon(Icons.clear),
                  onPressed: () => setState(() { _selectedFarmer = null; _searchCtrl.clear(); })) : null),
              onChanged: _onSearchChanged),
            if (_showResults) Container(
              constraints: const BoxConstraints(maxHeight: 200),
              margin: const EdgeInsets.only(top: 4),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12),
                boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.1), blurRadius: 10)]),
              child: ListView.builder(shrinkWrap: true, itemCount: _searchResults.length,
                itemBuilder: (_, i) {
                  final f = _searchResults[i];
                  return ListTile(
                    leading: CircleAvatar(backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                      child: Text(f.name[0], style: const TextStyle(color: AppColors.primary))),
                    title: Text(f.name, style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
                    subtitle: Text('${f.farmerCode ?? ""} · ${f.city ?? ""}'),
                    onTap: () => _selectFarmer(f));
                }),
            ),
            if (_selectedFarmer != null) ...[
              const SizedBox(height: 8),
              Container(padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(color: AppColors.success.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
                child: Row(children: [
                  const Icon(Icons.check_circle, color: AppColors.success, size: 20),
                  const SizedBox(width: 8),
                  Expanded(child: Text('${_selectedFarmer!.name} · ${_selectedFarmer!.cattleSummary}',
                    style: GoogleFonts.inter(fontWeight: FontWeight.w500, color: AppColors.success))),
                ])),
            ],
            const SizedBox(height: 24),
            // Date
            Text('Collection Date', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            InkWell(
              onTap: () async {
                final picked = await showDatePicker(context: context, initialDate: _date,
                  firstDate: DateTime(2020), lastDate: DateTime.now());
                if (picked != null) setState(() => _date = picked);
              },
              child: Container(padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(color: Colors.grey.shade50, borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.divider)),
                child: Row(children: [
                  const Icon(Icons.calendar_today, color: AppColors.primary),
                  const SizedBox(width: 12),
                  Text(DateFormat('dd MMM yyyy').format(_date), style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w500)),
                ])),
            ),
            const SizedBox(height: 24),
            // Session toggle
            Text('Session', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            Row(children: [
              _sessionChip('🌅 Morning', 'morning'),
              const SizedBox(width: 12),
              _sessionChip('🌙 Evening', 'evening'),
            ]),
            const SizedBox(height: 24),
            // Cattle entries
            ..._entries.asMap().entries.map((e) => _buildCattleCard(e.key, e.value)),
            if (_entries.length < 2)
              TextButton.icon(icon: const Icon(Icons.add), label: const Text('Add Another Cattle'),
                onPressed: () => setState(() => _entries.add(_CattleEntry(cattleType: _entries.first.cattleType == 'cow' ? 'buffalo' : 'cow')))),
            const SizedBox(height: 32),
            BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
              return SizedBox(height: 54, child: ElevatedButton.icon(
                onPressed: state is OwnerLoading ? null : _submit,
                icon: state is OwnerLoading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                  : const Icon(Icons.check_circle),
                label: Text('Submit Collection', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
                style: ElevatedButton.styleFrom(shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)))));
            }),
            const SizedBox(height: 40),
          ])),
        ),
      ),
    );
  }

  Widget _sessionChip(String label, String value) {
    final selected = _session == value;
    return Expanded(child: GestureDetector(
      onTap: () => setState(() => _session = value),
      child: AnimatedContainer(duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 14),
        decoration: BoxDecoration(color: selected ? AppColors.primary : Colors.grey.shade100,
          borderRadius: BorderRadius.circular(12), border: Border.all(color: selected ? AppColors.primary : AppColors.divider)),
        child: Center(child: Text(label, style: GoogleFonts.inter(fontWeight: FontWeight.w600,
          color: selected ? Colors.white : AppColors.textPrimaryLight)))),
    ));
  }

  Widget _buildCattleCard(int index, _CattleEntry entry) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.divider),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 8)]),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Text('Cattle ${index + 1}', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w700)),
          const Spacer(),
          if (_entries.length > 1) IconButton(icon: const Icon(Icons.close, size: 20),
            onPressed: () => setState(() => _entries.removeAt(index))),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          _cattleTypeChip('🐄 Cow', 'cow', entry),
          const SizedBox(width: 12),
          _cattleTypeChip('🐃 Buffalo', 'buffalo', entry),
        ]),
        const SizedBox(height: 16),
        Row(children: [
          Expanded(child: TextFormField(controller: entry.qtyCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Quantity (L)'),
            validator: (v) => v == null || v.isEmpty ? 'Required' : null)),
          const SizedBox(width: 12),
          Expanded(child: TextFormField(controller: entry.fatCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Fat %'))),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: TextFormField(controller: entry.snfCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'SNF %'))),
          const SizedBox(width: 12),
          Expanded(child: TextFormField(controller: entry.waterCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Water Qty'))),
        ]),
      ]),
    );
  }

  Widget _cattleTypeChip(String label, String value, _CattleEntry entry) {
    final selected = entry.cattleType == value;
    return Expanded(child: GestureDetector(
      onTap: () => setState(() => entry.cattleType = value),
      child: AnimatedContainer(duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(color: selected ? AppColors.primary.withValues(alpha: 0.1) : Colors.grey.shade50,
          borderRadius: BorderRadius.circular(10), border: Border.all(color: selected ? AppColors.primary : AppColors.divider)),
        child: Center(child: Text(label, style: GoogleFonts.inter(fontWeight: FontWeight.w600,
          color: selected ? AppColors.primary : AppColors.textSecondaryLight)))),
    ));
  }
}

class _CattleEntry {
  String cattleType;
  final TextEditingController qtyCtrl = TextEditingController();
  final TextEditingController fatCtrl = TextEditingController();
  final TextEditingController snfCtrl = TextEditingController();
  final TextEditingController waterCtrl = TextEditingController(text: '0');
  _CattleEntry({this.cattleType = 'cow'});
}
