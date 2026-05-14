import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';
import 'package:dms_mobile/features/auth/cubit/auth_cubit.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with SingleTickerProviderStateMixin {
  final _formKey = GlobalKey<FormState>();
  final _emailPhoneCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  bool _obscure = true;
  late AnimationController _animCtrl;
  late Animation<Offset> _slide;

  @override
  void initState() {
    super.initState();
    _animCtrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 800));
    _slide = Tween<Offset>(begin: const Offset(0, 0.3), end: Offset.zero)
        .animate(CurvedAnimation(parent: _animCtrl, curve: Curves.easeOutCubic));
    _animCtrl.forward();
  }

  @override
  void dispose() {
    _emailPhoneCtrl.dispose();
    _passwordCtrl.dispose();
    _animCtrl.dispose();
    super.dispose();
  }

  void _login() {
    if (_formKey.currentState!.validate()) {
      context.read<AuthCubit>().login(_emailPhoneCtrl.text.trim(), _passwordCtrl.text);
    }
  }

  void _navigateByRole(String role) {
    switch (role) {
      case 'SUPER_ADMIN':
        Navigator.pushReplacementNamed(context, '/super-admin-dashboard');
        break;
      case 'DAIRY_COMPANY_ADMIN':
        Navigator.pushReplacementNamed(context, '/admin-dashboard');
        break;
      case 'DAIRY_OWNER':
        Navigator.pushReplacementNamed(context, '/owner-dashboard');
        break;
      case 'FARMER':
        Navigator.pushReplacementNamed(context, '/farmer-dashboard');
        break;
      default:
        Navigator.pushReplacementNamed(context, '/login');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: BlocListener<AuthCubit, AuthState>(
        listener: (context, state) {
          if (state is AuthLoginSuccess) {
            _navigateByRole(state.loginResponse.role);
          } else if (state is AuthError) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message), backgroundColor: AppColors.error));
          }
        },
        child: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter,
              colors: [Color(0xFF1B5E20), Color(0xFF2E7D32)], stops: [0.0, 0.4]),
          ),
          child: SafeArea(
            child: SingleChildScrollView(
              child: Column(children: [
                const SizedBox(height: 60),
                Container(width: 80, height: 80,
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22),
                    boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.15), blurRadius: 20, offset: const Offset(0, 8))]),
                  child: const Icon(Icons.water_drop_rounded, size: 44, color: AppColors.primary)),
                const SizedBox(height: 20),
                Text('Welcome Back', style: GoogleFonts.inter(fontSize: 28, fontWeight: FontWeight.w700, color: Colors.white)),
                const SizedBox(height: 6),
                Text('Sign in to continue', style: GoogleFonts.inter(fontSize: 15, color: Colors.white70)),
                const SizedBox(height: 40),
                SlideTransition(position: _slide, child: Container(
                  margin: const EdgeInsets.symmetric(horizontal: 24), padding: const EdgeInsets.all(28),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24),
                    boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.1), blurRadius: 30, offset: const Offset(0, 15))]),
                  child: Form(key: _formKey, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                    Text('Sign In', style: GoogleFonts.inter(fontSize: 22, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 24),
                    TextFormField(controller: _emailPhoneCtrl, keyboardType: TextInputType.emailAddress,
                      decoration: InputDecoration(labelText: 'Email or Phone', prefixIcon: const Icon(Icons.person_outline), filled: true, fillColor: Colors.grey.shade50),
                      validator: (v) => v == null || v.isEmpty ? 'Required' : null),
                    const SizedBox(height: 18),
                    TextFormField(controller: _passwordCtrl, obscureText: _obscure,
                      decoration: InputDecoration(labelText: 'Password', prefixIcon: const Icon(Icons.lock_outline), filled: true, fillColor: Colors.grey.shade50,
                        suffixIcon: IconButton(icon: Icon(_obscure ? Icons.visibility_off_outlined : Icons.visibility_outlined),
                          onPressed: () => setState(() => _obscure = !_obscure))),
                      validator: (v) => v == null || v.isEmpty ? 'Required' : null),
                    const SizedBox(height: 12),
                    Align(alignment: Alignment.centerRight, child: TextButton(
                      onPressed: () => Navigator.pushNamed(context, '/forgot-password'),
                      child: Text('Forgot Password?', style: GoogleFonts.inter(color: AppColors.primary, fontWeight: FontWeight.w600)))),
                    const SizedBox(height: 8),
                    BlocBuilder<AuthCubit, AuthState>(builder: (ctx, state) {
                      return SizedBox(height: 54, child: ElevatedButton(
                        onPressed: state is AuthLoading ? null : _login,
                        style: ElevatedButton.styleFrom(shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
                        child: state is AuthLoading
                          ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                          : Text('Sign In', style: GoogleFonts.inter(fontSize: 16, fontWeight: FontWeight.w600))));
                    }),
                    const SizedBox(height: 20),
                    Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Text("Don't have an account? ", style: GoogleFonts.inter(color: AppColors.textSecondaryLight)),
                      GestureDetector(onTap: () => Navigator.pushNamed(context, '/register'),
                        child: Text('Register', style: GoogleFonts.inter(color: AppColors.primary, fontWeight: FontWeight.w700))),
                    ]),
                  ])),
                )),
                const SizedBox(height: 40),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}
