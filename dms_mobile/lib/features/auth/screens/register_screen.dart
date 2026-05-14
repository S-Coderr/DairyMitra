import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/features/auth/cubit/auth_cubit.dart';
import 'package:dms_mobile/models/dairy_company.dart';
import 'package:dms_mobile/models/company_city.dart';
import 'package:dms_mobile/models/dairy_owner_info.dart';

const _securityQuestions = [
  "What is your mother's maiden name?",
  "What is the name of your first pet?",
  "What is your favorite color?",
  "What city were you born in?",
  "What is your favorite food?",
];

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});
  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _answerCtrl = TextEditingController();
  final _dairyNameCtrl = TextEditingController();

  String _userType = 'farmer';
  String? _securityQuestion;
  DairyCompany? _selectedCompany;
  CompanyCity? _selectedCity;
  DairyOwnerInfo? _selectedDairy;
  String? _selectedState;
  bool _hasCow = false;
  int _cowCount = 0;
  bool _hasBuffalo = false;
  int _buffaloCount = 0;
  bool _obscure = true;

  @override
  void initState() {
    super.initState();
    context.read<AuthCubit>().loadCompanies();
  }

  @override
  void dispose() {
    _nameCtrl.dispose(); _emailCtrl.dispose(); _phoneCtrl.dispose();
    _passwordCtrl.dispose(); _answerCtrl.dispose(); _dairyNameCtrl.dispose();
    super.dispose();
  }

  void _register() {
    if (!_formKey.currentState!.validate()) return;
    if (_emailCtrl.text.isEmpty && _phoneCtrl.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Email or phone is required')));
      return;
    }
    String? cattleDetails;
    if (_userType == 'farmer') {
      cattleDetails = jsonEncode({
        'hasCow': _hasCow, 'cowCount': _cowCount,
        'hasBuffalo': _hasBuffalo, 'buffaloCount': _buffaloCount,
      });
    }
    context.read<AuthCubit>().register(
      name: _nameCtrl.text.trim(),
      email: _emailCtrl.text.trim().isEmpty ? null : _emailCtrl.text.trim(),
      phone: _phoneCtrl.text.trim().isEmpty ? null : _phoneCtrl.text.trim(),
      password: _passwordCtrl.text,
      securityQuestion: _securityQuestion!,
      securityAnswer: _answerCtrl.text.trim(),
      userType: _userType,
      companyId: _selectedCompany?.id,
      city: _selectedCity?.city,
      state: _selectedState ?? _selectedCity?.state,
      dairyName: _userType == 'dairy_owner' ? _dairyNameCtrl.text.trim() : null,
      dairyCity: _userType == 'dairy_owner' ? _selectedCity?.city : null,
      ownerId: _selectedDairy?.id,
      cattleDetails: cattleDetails,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Register')),
      body: BlocListener<AuthCubit, AuthState>(
        listener: (ctx, state) {
          if (state is AuthRegisterSuccess) {
            showDialog(context: context, builder: (_) => AlertDialog(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              content: Column(mainAxisSize: MainAxisSize.min, children: [
                const SizedBox(height: 8),
                Container(padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: AppColors.success.withValues(alpha: 0.1), shape: BoxShape.circle),
                  child: const Icon(Icons.check_circle, color: AppColors.success, size: 56)),
                const SizedBox(height: 20),
                Text('Registration Submitted!', style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                Text(state.message, textAlign: TextAlign.center, style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
                const SizedBox(height: 24),
                SizedBox(width: double.infinity, child: ElevatedButton(onPressed: () {
                  Navigator.of(context).pop();
                  Navigator.of(context).pop();
                }, child: const Text('Go to Login'))),
              ]),
            ));
          } else if (state is AuthError) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
          }
        },
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(key: _formKey, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Create Account', style: GoogleFonts.inter(fontSize: 24, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            Text('Fill in your details to get started', style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
            const SizedBox(height: 24),
            // User type
            Text('I am a:', style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            Wrap(spacing: 12, runSpacing: 12, children: [
              _typeChipSmall('Farmer', 'farmer', Icons.agriculture),
              _typeChipSmall('Dairy Owner', 'dairy_owner', Icons.store),
              _typeChipSmall('Company Admin', 'dairy_company_admin', Icons.admin_panel_settings),
            ]),
            const SizedBox(height: 20),
            // Name
            TextFormField(controller: _nameCtrl,
              decoration: const InputDecoration(labelText: 'Full Name *', prefixIcon: Icon(Icons.person_outline)),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null),
            const SizedBox(height: 16),
            // Email & Phone
            TextFormField(controller: _emailCtrl, keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(labelText: 'Email', prefixIcon: Icon(Icons.email_outlined))),
            const SizedBox(height: 16),
            TextFormField(controller: _phoneCtrl, keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Phone', prefixIcon: Icon(Icons.phone_outlined))),
            const SizedBox(height: 16),
            // Password
            TextFormField(controller: _passwordCtrl, obscureText: _obscure,
              decoration: InputDecoration(labelText: 'Password *', prefixIcon: const Icon(Icons.lock_outline),
                suffixIcon: IconButton(icon: Icon(_obscure ? Icons.visibility_off_outlined : Icons.visibility_outlined),
                  onPressed: () => setState(() => _obscure = !_obscure))),
              validator: (v) => v == null || v.length < 6 ? 'Min 6 chars' : null),
            const SizedBox(height: 16),
            // Security Question
            DropdownButtonFormField<String>(
              initialValue: _securityQuestion, isExpanded: true,
              decoration: const InputDecoration(labelText: 'Security Question *', prefixIcon: Icon(Icons.security)),
              items: _securityQuestions.map((q) => DropdownMenuItem(value: q, child: Text(q, overflow: TextOverflow.ellipsis))).toList(),
              onChanged: (v) => setState(() => _securityQuestion = v),
              validator: (v) => v == null ? 'Required' : null),
            const SizedBox(height: 16),
            TextFormField(controller: _answerCtrl,
              decoration: const InputDecoration(labelText: 'Security Answer *', prefixIcon: Icon(Icons.question_answer_outlined)),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null),
            const SizedBox(height: 24),
            const Divider(),
            const SizedBox(height: 16),
            // Company dropdown (for all types except when not needed)
            if (_userType != 'dairy_company_admin' || true) ...[
              BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
                final companies = ctx.read<AuthCubit>().companies;
                return DropdownButtonFormField<DairyCompany>(
                  initialValue: _selectedCompany, isExpanded: true,
                  decoration: const InputDecoration(labelText: 'Dairy Company *', prefixIcon: Icon(Icons.business)),
                  items: companies.map((c) => DropdownMenuItem(value: c, child: Text(c.name))).toList(),
                  onChanged: (v) { setState(() { _selectedCompany = v; _selectedCity = null; _selectedState = null; _selectedDairy = null; });
                    if (v != null) ctx.read<AuthCubit>().loadCities(v.id); },
                  validator: (v) => v == null ? 'Required' : null);
              }),
              const SizedBox(height: 16),
            ],
            // Dairy Company Admin - needs city/state
            if (_userType == 'dairy_company_admin') ...[
              BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
                final cities = ctx.read<AuthCubit>().cities;
                return DropdownButtonFormField<CompanyCity>(
                  initialValue: _selectedCity, isExpanded: true,
                  decoration: const InputDecoration(labelText: 'City *', prefixIcon: Icon(Icons.location_city)),
                  items: cities.map((c) => DropdownMenuItem(value: c, child: Text('${c.city}${c.state != null ? " (${c.state})" : ""}'))).toList(),
                  onChanged: (v) => setState(() { _selectedCity = v; _selectedState = v?.state; }),
                  validator: (v) => v == null ? 'Required' : null);
              }),
            ],
            // Farmer fields
            if (_userType == 'farmer') ...[
              BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
                final cities = ctx.read<AuthCubit>().cities;
                final states = cities.map((c) => c.state).where((s) => s != null).toSet().toList();
                return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  if (states.isNotEmpty) ...[
                    DropdownButtonFormField<String>(initialValue: _selectedState, isExpanded: true,
                      decoration: const InputDecoration(labelText: 'State', prefixIcon: Icon(Icons.map)),
                      items: states.map((s) => DropdownMenuItem(value: s, child: Text(s!))).toList(),
                      onChanged: (v) => setState(() { _selectedState = v; _selectedCity = null; _selectedDairy = null; })),
                    const SizedBox(height: 16),
                  ],
                  DropdownButtonFormField<CompanyCity>(initialValue: _selectedCity, isExpanded: true,
                    decoration: const InputDecoration(labelText: 'City *', prefixIcon: Icon(Icons.location_city)),
                    items: cities.where((c) => _selectedState == null || c.state == _selectedState)
                      .map((c) => DropdownMenuItem(value: c, child: Text(c.city))).toList(),
                    onChanged: (v) { setState(() { _selectedCity = v; _selectedDairy = null; });
                      if (v != null && _selectedCompany != null) ctx.read<AuthCubit>().loadDairies(_selectedCompany!.id, v.city); },
                    validator: (v) => v == null ? 'Required' : null),
                ]);
              }),
              const SizedBox(height: 16),
              BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
                final dairies = ctx.read<AuthCubit>().dairies;
                return DropdownButtonFormField<DairyOwnerInfo>(initialValue: _selectedDairy, isExpanded: true,
                  decoration: const InputDecoration(labelText: 'Select Dairy *', prefixIcon: Icon(Icons.store)),
                  items: dairies.map((d) => DropdownMenuItem(value: d, child: Text('${d.dairyName ?? d.name} - ${d.city ?? ""}'))).toList(),
                  onChanged: (v) => setState(() => _selectedDairy = v),
                  validator: (v) => v == null ? 'Required' : null);
              }),
              const SizedBox(height: 20),
              // Cattle details
              Text('Cattle Details', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600)),
              const SizedBox(height: 12),
              _cattleRow('Has Cow', _hasCow, _cowCount, (v) => setState(() => _hasCow = v), (v) => setState(() => _cowCount = v)),
              const SizedBox(height: 12),
              _cattleRow('Has Buffalo', _hasBuffalo, _buffaloCount, (v) => setState(() => _hasBuffalo = v), (v) => setState(() => _buffaloCount = v)),
            ],
            if (_userType == 'dairy_owner') ...[
              TextFormField(controller: _dairyNameCtrl,
                decoration: const InputDecoration(labelText: 'Dairy Name *', prefixIcon: Icon(Icons.storefront)),
                validator: (v) => v == null || v.isEmpty ? 'Required' : null),
              const SizedBox(height: 16),
              BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
                final cities = ctx.read<AuthCubit>().cities;
                return DropdownButtonFormField<CompanyCity>(initialValue: _selectedCity, isExpanded: true,
                  decoration: const InputDecoration(labelText: 'City *', prefixIcon: Icon(Icons.location_city)),
                  items: cities.map((c) => DropdownMenuItem(value: c, child: Text(c.city))).toList(),
                  onChanged: (v) => setState(() => _selectedCity = v),
                  validator: (v) => v == null ? 'Required' : null);
              }),
            ],
            const SizedBox(height: 32),
            BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
              return SizedBox(height: 54, child: ElevatedButton(
                onPressed: state is AuthLoading ? null : _register,
                style: ElevatedButton.styleFrom(shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
                child: state is AuthLoading
                  ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                  : Text('Register', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600))));
            }),
            const SizedBox(height: 40),
          ])),
        ),
      ),
    );
  }

  Widget _typeChipSmall(String label, String value, IconData icon) {
    final selected = _userType == value;
    return GestureDetector(
      onTap: () => setState(() { _userType = value; _selectedCity = null; _selectedDairy = null; _selectedState = null; }),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
        decoration: BoxDecoration(
          color: selected ? AppColors.primary : Colors.grey.shade100,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: selected ? AppColors.primary : AppColors.divider, width: 1.5),
        ),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(icon, size: 18, color: selected ? Colors.white : AppColors.textSecondaryLight),
          const SizedBox(width: 6),
          Text(label, style: GoogleFonts.inter(fontSize: 13, fontWeight: FontWeight.w600, color: selected ? Colors.white : AppColors.textPrimaryLight)),
        ]),
      ),
    );
  }

  Widget _cattleRow(String label, bool has, int count, ValueChanged<bool> onToggle, ValueChanged<int> onCount) {
    return Container(
      padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: Colors.grey.shade50, borderRadius: BorderRadius.circular(12)),
      child: Row(children: [
        Expanded(child: Text(label, style: GoogleFonts.inter(fontWeight: FontWeight.w500))),
        Switch(value: has, onChanged: onToggle, activeThumbColor: AppColors.primary),
        if (has) SizedBox(width: 80, child: TextFormField(
          initialValue: count.toString(), keyboardType: TextInputType.number, textAlign: TextAlign.center,
          decoration: const InputDecoration(labelText: 'Count', contentPadding: EdgeInsets.symmetric(horizontal: 8, vertical: 8)),
          onChanged: (v) => onCount(int.tryParse(v) ?? 0))),
      ]),
    );
  }
}
