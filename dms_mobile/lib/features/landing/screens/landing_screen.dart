import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dms_mobile/shared/theme/app_theme.dart';

class LandingScreen extends StatefulWidget {
  const LandingScreen({super.key});

  @override
  State<LandingScreen> createState() => _LandingScreenState();
}

class _LandingScreenState extends State<LandingScreen> {
  final ScrollController _scrollController = ScrollController();
  bool _isScrolled = false;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(() {
      if (_scrollController.offset > 50 && !_isScrolled) {
        setState(() => _isScrolled = true);
      } else if (_scrollController.offset <= 50 && _isScrolled) {
        setState(() => _isScrolled = false);
      }
    });
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // For responsive layout
    final screenWidth = MediaQuery.of(context).size.width;
    final isDesktop = screenWidth > 900;
    final isTablet = screenWidth > 600 && screenWidth <= 900;

    return Scaffold(
      backgroundColor: AppColors.backgroundLight,
      body: Stack(
        children: [
          // Background soft blobs/gradients (optional for extra smooth feel)
          Positioned(
            top: -200,
            right: -100,
            child: Container(
              width: 600,
              height: 600,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.primaryLight.withValues(alpha: 0.05),
              ),
            ),
          ),
          
          // Main Content
          SingleChildScrollView(
            controller: _scrollController,
            child: Column(
              children: [
                const SizedBox(height: 100), // Space for fixed navbar
                _buildHeroSection(isDesktop, isTablet),
                const SizedBox(height: 80),
                _buildStatsSection(isDesktop),
                const SizedBox(height: 100),
                _buildFeaturesSection(isDesktop),
                const SizedBox(height: 100),
                _buildEcosystemSection(isDesktop),
                const SizedBox(height: 100),
                _buildFooterCTA(),
                _buildBottomFooter(),
              ],
            ),
          ),
          
          // Fixed Navigation Bar
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            child: _buildNavigationBar(isDesktop),
          ),
        ],
      ),
    );
  }

  Widget _buildNavigationBar(bool isDesktop) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      height: 80,
      padding: EdgeInsets.symmetric(horizontal: isDesktop ? 100 : 24),
      decoration: BoxDecoration(
        color: _isScrolled ? Colors.white.withValues(alpha: 0.95) : Colors.transparent,
        boxShadow: _isScrolled 
          ? [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 10, offset: const Offset(0, 4))]
          : [],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          // Logo
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.primary,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.water_drop_rounded, color: Colors.white, size: 24),
              ),
              const SizedBox(width: 12),
              Text(
                'DairyMitra',
                style: GoogleFonts.outfit(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                  color: AppColors.textPrimaryLight,
                ),
              ),
            ],
          ),
          
          // Center Links (Desktop only)
          if (isDesktop)
            Row(
              children: [
                _navLink('Features'),
                const SizedBox(width: 40),
                _navLink('Ecosystem'),
                const SizedBox(width: 40),
                _navLink('Testimonials'),
              ],
            ),
            
          // Auth Buttons
          Row(
            children: [
              TextButton(
                onPressed: () => Navigator.pushNamed(context, '/login'),
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.primary,
                  padding: EdgeInsets.symmetric(horizontal: isDesktop ? 16 : 8),
                ),
                child: const Text('Login'),
              ),
              SizedBox(width: isDesktop ? 16 : 8),
              ElevatedButton(
                onPressed: () => Navigator.pushNamed(context, '/register'),
                style: ElevatedButton.styleFrom(
                  padding: EdgeInsets.symmetric(horizontal: isDesktop ? 24 : 16, vertical: isDesktop ? 14 : 10),
                ),
                child: Text(isDesktop ? 'Get Started' : 'Register'),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _navLink(String title) {
    return Text(
      title,
      style: GoogleFonts.outfit(
        fontSize: 15,
        fontWeight: FontWeight.w500,
        color: AppColors.textSecondaryLight,
      ),
    );
  }

  Widget _buildHeroSection(bool isDesktop, bool isTablet) {
    Widget leftContent = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          decoration: BoxDecoration(
            color: AppColors.primaryLight.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(20),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.star_rounded, size: 16, color: AppColors.primary),
              const SizedBox(width: 8),
              Text(
                'The Modern Dairy Ecosystem',
                style: GoogleFonts.outfit(
                  color: AppColors.primary,
                  fontWeight: FontWeight.w600,
                  fontSize: 13,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),
        RichText(
          text: TextSpan(
            style: GoogleFonts.outfit(
              fontSize: isDesktop ? 64 : 42,
              fontWeight: FontWeight.w800,
              color: AppColors.textPrimaryLight,
              height: 1.1,
              letterSpacing: -1.5,
            ),
            children: const [
              TextSpan(text: 'Smart Dairy\n'),
              TextSpan(text: 'Management\n', style: TextStyle(color: AppColors.primary)),
              TextSpan(text: 'Platform'),
            ],
          ),
        ),
        const SizedBox(height: 24),
        Text(
          'Connect farmers, collection centers, and dairy companies in one seamless, automated ecosystem. Track production, manage payments, and scale your dairy business.',
          style: GoogleFonts.outfit(
            fontSize: 18,
            color: AppColors.textSecondaryLight,
            height: 1.6,
          ),
        ),
        const SizedBox(height: 40),
        Wrap(
          spacing: 16,
          runSpacing: 16,
          children: [
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, '/register'),
              style: ElevatedButton.styleFrom(
                padding: EdgeInsets.symmetric(horizontal: isDesktop ? 32 : 24, vertical: isDesktop ? 20 : 16),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: const [
                  Text('Start for free'),
                  SizedBox(width: 8),
                  Icon(Icons.arrow_forward, size: 18),
                ],
              ),
            ),
            OutlinedButton(
              onPressed: () {},
              style: OutlinedButton.styleFrom(
                padding: EdgeInsets.symmetric(horizontal: isDesktop ? 32 : 24, vertical: isDesktop ? 20 : 16),
                backgroundColor: Colors.white,
              ),
              child: const Text('Explore Platform'),
            ),
          ],
        ),
      ],
    );

    Widget rightContent = Container(
      height: isDesktop ? 500 : 350,
      margin: EdgeInsets.only(left: isDesktop ? 40 : 0),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(32),
        boxShadow: [
          BoxShadow(
            color: AppColors.primary.withValues(alpha: 0.1),
            blurRadius: 40,
            offset: const Offset(0, 20),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(32),
        // We use a beautiful glassmorphism mockup here
        child: Stack(
          fit: StackFit.expand,
          children: [
            Container(
              color: Colors.white,
              child: Center(
                child: Container(
                  width: double.infinity,
                  height: double.infinity,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [
                        Colors.blue.shade50,
                        Colors.white,
                      ],
                    ),
                  ),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      // Mock Dashboard UI inside the container
                      Positioned(
                        top: 40, right: 40, left: 40, bottom: 40,
                        child: Container(
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.7),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: Colors.white),
                            boxShadow: [
                              BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 20),
                            ],
                          ),
                          child: Column(
                            children: [
                              Container(height: 40, decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.divider)))),
                              Expanded(
                                child: Row(
                                  children: [
                                    Container(width: 60, decoration: const BoxDecoration(border: Border(right: BorderSide(color: AppColors.divider)))),
                                    Expanded(
                                      child: Padding(
                                        padding: const EdgeInsets.all(20),
                                        child: Column(
                                          children: [
                                            Row(
                                              children: [
                                                Expanded(child: Container(height: 80, decoration: BoxDecoration(color: Colors.blue.shade50, borderRadius: BorderRadius.circular(12)))),
                                                const SizedBox(width: 16),
                                                Expanded(child: Container(height: 80, decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(12)))),
                                                const SizedBox(width: 16),
                                                Expanded(child: Container(height: 80, decoration: BoxDecoration(color: Colors.orange.shade50, borderRadius: BorderRadius.circular(12)))),
                                              ],
                                            ),
                                            const SizedBox(height: 16),
                                            Expanded(child: Container(decoration: BoxDecoration(color: Colors.grey.shade50, borderRadius: BorderRadius.circular(12)))),
                                          ],
                                        ),
                                      )
                                    )
                                  ],
                                ),
                              )
                            ],
                          ),
                        ),
                      ),
                      
                      // Floating Glass Card 1
                      Positioned(
                        top: 20,
                        left: 10,
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.08), blurRadius: 20, offset: const Offset(0, 8))],
                          ),
                          child: Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(color: Colors.green.shade50, shape: BoxShape.circle),
                                child: const Icon(Icons.water_drop, color: Colors.green, size: 20),
                              ),
                              const SizedBox(width: 12),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('Milk Collected', style: GoogleFonts.outfit(color: AppColors.textSecondaryLight, fontSize: 12)),
                                  Text('4,250 L', style: GoogleFonts.outfit(fontWeight: FontWeight.bold, fontSize: 18)),
                                ],
                              )
                            ],
                          ),
                        ),
                      ),
                      
                      // Floating Glass Card 2
                      Positioned(
                        bottom: 20,
                        right: 10,
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.08), blurRadius: 20, offset: const Offset(0, 8))],
                          ),
                          child: Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(color: Colors.blue.shade50, shape: BoxShape.circle),
                                child: const Icon(Icons.people, color: Colors.blue, size: 20),
                              ),
                              const SizedBox(width: 12),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('Active Farmers', style: GoogleFonts.outfit(color: AppColors.textSecondaryLight, fontSize: 12)),
                                  Text('1,402', style: GoogleFonts.outfit(fontWeight: FontWeight.bold, fontSize: 18)),
                                ],
                              )
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );

    return Padding(
      padding: EdgeInsets.symmetric(horizontal: isDesktop ? 100 : 24),
      child: isDesktop 
          ? Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Expanded(flex: 5, child: leftContent),
                Expanded(flex: 6, child: rightContent),
              ],
            )
          : Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                leftContent,
                const SizedBox(height: 60),
                rightContent,
              ],
            ),
    );
  }

  Widget _buildStatsSection(bool isDesktop) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.symmetric(vertical: 40, horizontal: isDesktop ? 100 : 24),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border.symmetric(horizontal: BorderSide(color: AppColors.divider.withValues(alpha: 0.5))),
      ),
      child: Wrap(
        alignment: WrapAlignment.spaceAround,
        runSpacing: 32,
        children: [
          _statItem('500K+', 'TOTAL MILK (L)'),
          _statItem('10K+', 'ACTIVE FARMERS'),
          _statItem('250+', 'DAIRY CENTERS'),
          _statItem('₹1M+', 'DAILY REVENUE'),
        ],
      ),
    );
  }

  Widget _statItem(String value, String label) {
    return SizedBox(
      width: 180,
      child: Column(
        children: [
          Text(
            value,
            style: GoogleFonts.outfit(
              fontSize: 40,
              fontWeight: FontWeight.w800,
              color: AppColors.textPrimaryLight,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            label,
            style: GoogleFonts.outfit(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              letterSpacing: 1.5,
              color: AppColors.textSecondaryLight,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFeaturesSection(bool isDesktop) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: isDesktop ? 100 : 24),
      child: Column(
        children: [
          Text(
            'Enterprise Features for Modern Dairy',
            textAlign: TextAlign.center,
            style: GoogleFonts.outfit(
              fontSize: isDesktop ? 40 : 32,
              fontWeight: FontWeight.w800,
              color: AppColors.textPrimaryLight,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Everything you need to run your dairy operations smoothly, transparently, and profitably.',
            textAlign: TextAlign.center,
            style: GoogleFonts.outfit(
              fontSize: 18,
              color: AppColors.textSecondaryLight,
            ),
          ),
          const SizedBox(height: 60),
          
          GridView.count(
            crossAxisCount: isDesktop ? 3 : 1,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 24,
            crossAxisSpacing: 24,
            childAspectRatio: isDesktop ? 1.4 : 2,
            children: [
              _featureCard(Icons.water_drop, Colors.blue, 'Milk Collection', 'Automate daily entry with FAT/SNF recording and instant price calculation.'),
              _featureCard(Icons.people, Colors.green, 'Farmer Management', 'Maintain digital profiles, cattle count, and historical production data.'),
              _featureCard(Icons.bar_chart, Colors.purple, 'Real-time Analytics', 'Visualize production trends, revenue, and collection metrics instantly.'),
              _featureCard(Icons.payments, Colors.orange, 'Smart Payments', 'Automate billing cycles and generate clear payment slips for farmers.'),
              _featureCard(Icons.shield, Colors.red, 'Role-based Access', 'Secure platform with distinct portals for Admins, Owners, and Farmers.'),
              _featureCard(Icons.inventory, Colors.teal, 'Inventory Tracking', 'Manage cattle feed, equipment, and dairy supplies efficiently.'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _featureCard(IconData icon, Color color, String title, String desc) {
    return Container(
      padding: const EdgeInsets.all(32),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.divider.withValues(alpha: 0.5)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: color, size: 28),
          ),
          const SizedBox(height: 24),
          Text(
            title,
            style: GoogleFonts.outfit(
              fontSize: 20,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimaryLight,
            ),
          ),
          const SizedBox(height: 12),
          Expanded(
            child: Text(
              desc,
              style: GoogleFonts.outfit(
                fontSize: 15,
                height: 1.5,
                color: AppColors.textSecondaryLight,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEcosystemSection(bool isDesktop) {
    Widget leftContent = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Connected Dairy Ecosystem',
          style: GoogleFonts.outfit(
            fontSize: isDesktop ? 40 : 32,
            fontWeight: FontWeight.w800,
            color: AppColors.textPrimaryLight,
          ),
        ),
        const SizedBox(height: 16),
        Text(
          'From farm to factory, DairyMitra ensures complete transparency and efficiency at every step of the supply chain.',
          style: GoogleFonts.outfit(
            fontSize: 18,
            color: AppColors.textSecondaryLight,
            height: 1.6,
          ),
        ),
        const SizedBox(height: 40),
        _ecosystemStep('1', 'Farmers', 'Submit milk, track daily FAT/SNF, and receive transparent payments.'),
        const SizedBox(height: 24),
        _ecosystemStep('2', 'Collection Centers', 'Aggregate milk, manage local farmers, and distribute cattle feed.'),
        const SizedBox(height: 24),
        _ecosystemStep('3', 'Dairy Companies', 'Monitor supply, approve centers, and analyze regional production.'),
      ],
    );

    Widget rightContent = Container(
      margin: EdgeInsets.only(left: isDesktop ? 60 : 0),
      height: isDesktop ? 500 : 300,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(32),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.1),
            blurRadius: 40,
            offset: const Offset(0, 20),
          ),
        ],
        // We'll use a placeholder network image of a lush green dairy farm 
        // Since user requested the exact screenshot aesthetic.
        image: const DecorationImage(
          image: NetworkImage('https://images.unsplash.com/photo-1500595046743-cd271d694d30?q=80&w=2074&auto=format&fit=crop'),
          fit: BoxFit.cover,
        ),
      ),
    );

    return Padding(
      padding: EdgeInsets.symmetric(horizontal: isDesktop ? 100 : 24),
      child: isDesktop 
          ? Row(
              children: [
                Expanded(child: leftContent),
                Expanded(child: rightContent),
              ],
            )
          : Column(
              children: [
                leftContent,
                const SizedBox(height: 60),
                rightContent,
              ],
            ),
    );
  }

  Widget _ecosystemStep(String number, String title, String desc) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 32,
          height: 32,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: AppColors.primaryLight.withValues(alpha: 0.1),
            shape: BoxShape.circle,
          ),
          child: Text(
            number,
            style: GoogleFonts.outfit(
              color: AppColors.primary,
              fontWeight: FontWeight.w800,
              fontSize: 16,
            ),
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: GoogleFonts.outfit(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textPrimaryLight,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                desc,
                style: GoogleFonts.outfit(
                  fontSize: 15,
                  color: AppColors.textSecondaryLight,
                  height: 1.5,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildFooterCTA() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 80, horizontal: 24),
      decoration: const BoxDecoration(
        color: Color(0xFF0F172A), // Deep Navy
      ),
      child: Column(
        children: [
          Text(
            'Ready to Digitize Your Dairy?',
            textAlign: TextAlign.center,
            style: GoogleFonts.outfit(
              fontSize: 40,
              fontWeight: FontWeight.w800,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Join thousands of farmers and companies modernizing their operations with DairyMitra.',
            textAlign: TextAlign.center,
            style: GoogleFonts.outfit(
              fontSize: 18,
              color: Colors.white.withValues(alpha: 0.7),
            ),
          ),
          const SizedBox(height: 40),
          ElevatedButton(
            onPressed: () => Navigator.pushNamed(context, '/register'),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white,
              foregroundColor: Color(0xFF0F172A),
              padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 20),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: const [
                Text('Create Free Account'),
                SizedBox(width: 8),
                Icon(Icons.arrow_forward, size: 18),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomFooter() {
    return LayoutBuilder(
      builder: (context, constraints) {
        final isDesktop = constraints.maxWidth > 600;
        return Container(
          width: double.infinity,
          padding: EdgeInsets.symmetric(vertical: 32, horizontal: isDesktop ? 100 : 24),
          color: const Color(0xFF0B1120), // Even darker navy
          child: Flex(
            direction: isDesktop ? Axis.horizontal : Axis.vertical,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.water_drop, color: Colors.white, size: 20),
                  const SizedBox(width: 8),
                  Text(
                    'DairyMitra',
                    style: GoogleFonts.outfit(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
              if (!isDesktop) const SizedBox(height: 24),
              Text(
                '© 2026 DairyMitra. All rights reserved.',
                style: GoogleFonts.outfit(
                  color: Colors.white.withValues(alpha: 0.5),
                  fontSize: 14,
                ),
              ),
              if (!isDesktop) const SizedBox(height: 24),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text('Privacy', style: GoogleFonts.outfit(color: Colors.white.withValues(alpha: 0.5), fontSize: 14)),
                  const SizedBox(width: 24),
                  Text('Terms', style: GoogleFonts.outfit(color: Colors.white.withValues(alpha: 0.5), fontSize: 14)),
                ],
              ),
            ],
          ),
        );
      }
    );
  }
}
