import 'dart:async';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/shared/widgets/common_widgets.dart';
import 'package:dms_mobile/features/dairy_owner/cubit/owner_cubit.dart';
import 'package:dms_mobile/models/farmer.dart';

class RecordPaymentScreen extends StatefulWidget {
  const RecordPaymentScreen({super.key});
  @override
  State<RecordPaymentScreen> createState() => _RecordPaymentScreenState();
}

class _RecordPaymentScreenState extends State<RecordPaymentScreen> {
  final _formKey = GlobalKey<FormState>();
  final _searchCtrl = TextEditingController();
  final _amountCtrl = TextEditingController();
  Timer? _debounce;
  Farmer? _selectedFarmer;
  DateTime _date = DateTime.now();
  String _mode = 'cash';
  Uint8List? _proofBytes;
  String? _proofName;
  List<Farmer> _searchResults = [];
  bool _showResults = false;

  void _onSearch(String q) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 400), () {
      if (q.length >= 2) {
        context.read<OwnerCubit>().searchFarmers(q);
      } else {
        setState(() { _searchResults = []; _showResults = false; });
      }
    });
  }

  void _pickImage() async {
    final picked = await ImagePicker().pickImage(source: ImageSource.gallery, maxWidth: 1024, imageQuality: 80);
    if (picked != null) {
      final bytes = await picked.readAsBytes();
      setState(() { _proofBytes = bytes; _proofName = picked.name; });
    }
  }

  void _submit() {
    if (!_formKey.currentState!.validate() || _selectedFarmer == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Select farmer and fill amount')));
      return;
    }
    context.read<OwnerCubit>().recordPayment(
      farmerId: _selectedFarmer!.id,
      paymentDate: DateFormat('yyyy-MM-dd').format(_date),
      amount: _amountCtrl.text.trim(),
      paymentMode: _mode,
      proofBytes: _proofBytes,
      proofName: _proofName,
    );
  }

  @override
  void dispose() { _searchCtrl.dispose(); _amountCtrl.dispose(); _debounce?.cancel(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Record Payment')),
      body: BlocListener<OwnerCubit, OwnerState>(
        listener: (ctx, state) {
          if (state is OwnerPaymentRecorded) {
            showDialog(context: context, builder: (_) => const ResultDialog(
              isSuccess: true, title: 'Payment Recorded!', message: 'Farmer has been notified.'));
          } else if (state is OwnerFarmerSearchResult) {
            setState(() { _searchResults = state.results; _showResults = state.results.isNotEmpty; });
          } else if (state is OwnerError) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
          }
        },
        child: SingleChildScrollView(padding: const EdgeInsets.all(20), child: Form(key: _formKey, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text('Select Farmer', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          TextFormField(controller: _searchCtrl,
            decoration: InputDecoration(labelText: 'Search farmer', prefixIcon: const Icon(Icons.search),
              suffixIcon: _selectedFarmer != null ? IconButton(icon: const Icon(Icons.clear),
                onPressed: () => setState(() { _selectedFarmer = null; _searchCtrl.clear(); })) : null),
            onChanged: _onSearch),
          if (_showResults) Container(constraints: const BoxConstraints(maxHeight: 180), margin: const EdgeInsets.only(top: 4),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12),
              boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.1), blurRadius: 10)]),
            child: ListView.builder(shrinkWrap: true, itemCount: _searchResults.length, itemBuilder: (_, i) {
              final f = _searchResults[i];
              return ListTile(title: Text(f.name), subtitle: Text(f.farmerCode ?? ''),
                onTap: () => setState(() { _selectedFarmer = f; _searchCtrl.text = f.name; _showResults = false; }));
            })),
          const SizedBox(height: 20),
          Text('Payment Date', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          InkWell(onTap: () async {
            final d = await showDatePicker(context: context, initialDate: _date, firstDate: DateTime(2020), lastDate: DateTime.now());
            if (d != null) setState(() => _date = d);
          }, child: Container(padding: const EdgeInsets.all(16), decoration: BoxDecoration(border: Border.all(color: AppColors.divider), borderRadius: BorderRadius.circular(12)),
            child: Row(children: [const Icon(Icons.calendar_today, color: AppColors.primary), const SizedBox(width: 12),
              Text(DateFormat('dd MMM yyyy').format(_date), style: GoogleFonts.inter(fontSize: 16))]))),
          const SizedBox(height: 20),
          Text('Payment Mode', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          Row(children: [
            _modeChip('💵 Cash', 'cash'), const SizedBox(width: 8),
            _modeChip('📱 UPI', 'upi'), const SizedBox(width: 8),
            _modeChip('🏦 Bank', 'bank_transfer'),
          ]),
          const SizedBox(height: 20),
          TextFormField(controller: _amountCtrl, keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Amount (₹) *', prefixIcon: Icon(Icons.currency_rupee)),
            validator: (v) => v == null || v.isEmpty ? 'Required' : null),
          const SizedBox(height: 20),
          Text('Payment Proof (Optional)', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          OutlinedButton.icon(icon: const Icon(Icons.photo_library, size: 18), label: const Text('Pick Image'),
            onPressed: _pickImage),
          if (_proofBytes != null) ...[
            const SizedBox(height: 12),
            ClipRRect(borderRadius: BorderRadius.circular(12),
              child: Image.memory(_proofBytes!, height: 150, width: double.infinity, fit: BoxFit.cover)),
          ],
          const SizedBox(height: 32),
          BlocBuilder<OwnerCubit, OwnerState>(builder: (ctx, state) {
            return SizedBox(height: 54, child: ElevatedButton.icon(
              onPressed: state is OwnerLoading ? null : _submit,
              icon: const Icon(Icons.check_circle),
              label: Text('Record Payment', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600))));
          }),
        ]))),
      ),
    );
  }

  Widget _modeChip(String label, String value) {
    final selected = _mode == value;
    return Expanded(child: GestureDetector(onTap: () => setState(() => _mode = value),
      child: AnimatedContainer(duration: const Duration(milliseconds: 200), padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(color: selected ? AppColors.primary : Colors.grey.shade100,
          borderRadius: BorderRadius.circular(10), border: Border.all(color: selected ? AppColors.primary : AppColors.divider)),
        child: Center(child: Text(label, style: GoogleFonts.inter(fontSize: 12, fontWeight: FontWeight.w600,
          color: selected ? Colors.white : AppColors.textPrimaryLight))))));
  }
}
