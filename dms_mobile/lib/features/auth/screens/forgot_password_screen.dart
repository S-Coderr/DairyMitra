import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/features/auth/cubit/auth_cubit.dart';

const _securityQuestions = [
  "What is your mother's maiden name?",
  "What is the name of your first pet?",
  "What is your favorite color?",
  "What city were you born in?",
  "What is your favorite food?",
];

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});
  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailPhoneCtrl = TextEditingController();
  final _answerCtrl = TextEditingController();
  final _newPasswordCtrl = TextEditingController();
  String? _securityQuestion;
  bool _obscure = true;

  @override
  void dispose() {
    _emailPhoneCtrl.dispose();
    _answerCtrl.dispose();
    _newPasswordCtrl.dispose();
    super.dispose();
  }

  void _submit() {
    if (_formKey.currentState!.validate()) {
      context.read<AuthCubit>().forgotPassword(
        emailOrPhone: _emailPhoneCtrl.text.trim(),
        securityQuestion: _securityQuestion!,
        securityAnswer: _answerCtrl.text.trim(),
        newPassword: _newPasswordCtrl.text,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reset Password')),
      body: BlocListener<AuthCubit, AuthState>(
        listener: (ctx, state) {
          if (state is AuthForgotPasswordSuccess) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Password reset successful!'), backgroundColor: AppColors.success));
            Navigator.pop(context);
          } else if (state is AuthError) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
          }
        },
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(key: _formKey, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Container(padding: const EdgeInsets.all(16), decoration: BoxDecoration(
              color: AppColors.info.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
              child: Row(children: [
                const Icon(Icons.info_outline, color: AppColors.info),
                const SizedBox(width: 12),
                Expanded(child: Text('Enter your details and answer the security question to reset your password.',
                  style: GoogleFonts.inter(fontSize: 13, color: AppColors.info))),
              ])),
            const SizedBox(height: 24),
            TextFormField(controller: _emailPhoneCtrl,
              decoration: const InputDecoration(labelText: 'Email or Phone *', prefixIcon: Icon(Icons.person_outline)),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(initialValue: _securityQuestion, isExpanded: true,
              decoration: const InputDecoration(labelText: 'Security Question *', prefixIcon: Icon(Icons.security)),
              items: _securityQuestions.map((q) => DropdownMenuItem(value: q, child: Text(q, overflow: TextOverflow.ellipsis))).toList(),
              onChanged: (v) => setState(() => _securityQuestion = v),
              validator: (v) => v == null ? 'Required' : null),
            const SizedBox(height: 16),
            TextFormField(controller: _answerCtrl,
              decoration: const InputDecoration(labelText: 'Security Answer *', prefixIcon: Icon(Icons.question_answer_outlined)),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null),
            const SizedBox(height: 16),
            TextFormField(controller: _newPasswordCtrl, obscureText: _obscure,
              decoration: InputDecoration(labelText: 'New Password *', prefixIcon: const Icon(Icons.lock_outline),
                suffixIcon: IconButton(icon: Icon(_obscure ? Icons.visibility_off_outlined : Icons.visibility_outlined),
                  onPressed: () => setState(() => _obscure = !_obscure))),
              validator: (v) => v == null || v.length < 6 ? 'Min 6 chars' : null),
            const SizedBox(height: 32),
            BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
              return SizedBox(height: 54, child: ElevatedButton(
                onPressed: state is AuthLoading ? null : _submit,
                child: state is AuthLoading
                  ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                  : Text('Reset Password', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600))));
            }),
          ])),
        ),
      ),
    );
  }
}
