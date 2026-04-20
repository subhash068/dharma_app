import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../auth/presentation/auth_providers.dart';
import '../../user/presentation/user_profile_providers.dart';

class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  String language = 'en';
  bool loading = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Parent Onboarding')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Set family language preference', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600)),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: language,
              items: const [
                DropdownMenuItem(value: 'en', child: Text('English')),
                DropdownMenuItem(value: 'hi', child: Text('Hindi')),
                DropdownMenuItem(value: 'ta', child: Text('Tamil')),
                DropdownMenuItem(value: 'te', child: Text('Telugu')),
              ],
              onChanged: (v) => setState(() => language = v ?? 'en'),
            ),
            const SizedBox(height: 20),
            FilledButton(
              onPressed: loading
                  ? null
                  : () async {
                      final uid = ref.read(authStateProvider).value;
                      if (uid == null) return;
                      setState(() => loading = true);
                      try {
                        await ref
                            .read(userProfileRepositoryProvider)
                            .completeOnboarding(uid: uid, preferredLanguage: language);
                        if (mounted) context.go('/dashboard');
                      } finally {
                        if (mounted) setState(() => loading = false);
                      }
                    },
              child: Text(loading ? 'Saving...' : 'Continue'),
            )
          ],
        ),
      ),
    );
  }
}
