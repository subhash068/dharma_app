import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../user/presentation/user_profile_providers.dart';
import 'auth_providers.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final emailCtrl = TextEditingController();
  final passwordCtrl = TextEditingController();
  bool loading = false;
  String? error;

  @override
  void dispose() {
    emailCtrl.dispose();
    passwordCtrl.dispose();
    super.dispose();
  }

  Future<void> _handlePostAuthNavigation() async {
    final uid = ref.read(authStateProvider).value;
    if (uid == null) return;

    final onboardingComplete = await ref.read(authRepositoryProvider).hasCompletedOnboarding(uid);
    if (!mounted) return;
    context.go(onboardingComplete ? '/dashboard' : '/onboarding');
  }

  @override
  Widget build(BuildContext context) {
    ref.listen(parentProfileProvider, (_, next) {
      if (next.valueOrNull != null && mounted) {
        context.go(next.valueOrNull!.onboardingComplete ? '/dashboard' : '/onboarding');
      }
    });

    return Scaffold(
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('Roots Learning', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  TextField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email')),
                  TextField(
                    controller: passwordCtrl,
                    obscureText: true,
                    decoration: const InputDecoration(labelText: 'Password'),
                  ),
                  const SizedBox(height: 16),
                  FilledButton(
                    onPressed: loading
                        ? null
                        : () async {
                            setState(() {
                              loading = true;
                              error = null;
                            });
                            try {
                              await ref
                                  .read(authRepositoryProvider)
                                  .signInWithEmail(emailCtrl.text.trim(), passwordCtrl.text.trim());
                              await _handlePostAuthNavigation();
                            } catch (e) {
                              if (mounted) setState(() => error = '$e');
                            } finally {
                              if (mounted) setState(() => loading = false);
                            }
                          },
                    child: Text(loading ? 'Signing in...' : 'Sign In'),
                  ),
                  const SizedBox(height: 8),
                  OutlinedButton.icon(
                    onPressed: loading
                        ? null
                        : () async {
                            setState(() {
                              loading = true;
                              error = null;
                            });
                            try {
                              await ref.read(authRepositoryProvider).signInWithGoogle();
                              await _handlePostAuthNavigation();
                            } catch (e) {
                              if (mounted) setState(() => error = '$e');
                            } finally {
                              if (mounted) setState(() => loading = false);
                            }
                          },
                    icon: const Icon(Icons.account_circle_outlined),
                    label: const Text('Continue with Google'),
                  ),
                  if (error != null) ...[
                    const SizedBox(height: 8),
                    Text(error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                  ]
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
