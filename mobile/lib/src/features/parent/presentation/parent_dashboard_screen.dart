import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../auth/presentation/auth_providers.dart';
import '../../billing/premium_providers.dart';
import '../../user/presentation/user_profile_providers.dart';

class ParentDashboardScreen extends ConsumerWidget {
  const ParentDashboardScreen({super.key});

@override
  Widget build(BuildContext context, WidgetRef ref) {
    final isPremium = ref.watch(premiumStatusProvider);
    final authState = ref.watch(authStateProvider);
    final uid = authState.valueOrNull;

    return Scaffold(
      appBar: AppBar(title: const Text('Parent Dashboard')),
      body: ListView(
        padding: const EdgeInsets.all(12),
        children: [
          Card(
            child: ListTile(
              title: const Text('Weekly Progress'),
              subtitle: Text('Stories: 8 ? Ritual streak: 6 days ? XP: 240 ? Plan: ${isPremium ? 'Premium' : 'Free'}'),
            ),
          ),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              FilledButton(onPressed: () => context.go('/children'), child: const Text('Child Profiles')),
              FilledButton(onPressed: () => context.go('/stories'), child: const Text('Stories')),
              FilledButton(onPressed: () => context.go('/rituals'), child: const Text('Daily Rituals')),
              FilledButton(onPressed: () => context.go('/festivals'), child: const Text('Festivals')),
            ],
          ),
          const SizedBox(height: 12),
          Card(
            child: ListTile(
              title: const Text('Recommendations'),
              subtitle: const Text('Try Panchatantra short stories and gratitude ritual this week.'),
              trailing: isPremium
                  ? const Icon(Icons.verified, color: Colors.green)
                  : OutlinedButton(
                      onPressed: uid == null
                          ? null
                          : () async {
                              await ref.read(premiumControllerProvider).startPremiumPurchase();
                              if (context.mounted) {
                                ScaffoldMessenger.of(context)
                                    .showSnackBar(const SnackBar(content: Text('Purchase flow started.')));
                              }
                            },
                      child: const Text('Upgrade'),
                    ),
            ),
          ),
        ],
      ),
    );
  }
}
