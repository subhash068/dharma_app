import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../billing/premium_gate.dart';
import '../../user/presentation/user_profile_providers.dart';
import '../domain/story.dart';
import 'stories_providers.dart';

class StoriesScreen extends ConsumerWidget {
  const StoriesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final asyncStories = ref.watch(storiesProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Stories')),
      body: asyncStories.when(
        data: (stories) => ListView.builder(
          itemCount: stories.length,
          itemBuilder: (_, i) => StoryCard(story: stories[i]),
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
      ),
    );
  }
}

class StoryCard extends ConsumerStatefulWidget {
  const StoryCard({super.key, required this.story});
  final Story story;

  @override
  ConsumerState<StoryCard> createState() => _StoryCardState();
}

class _StoryCardState extends ConsumerState<StoryCard> {
  bool loading = false;
  String? simplified;

  @override
  Widget build(BuildContext context) {
    final isPremium = ref.watch(premiumStatusProvider);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.story.title, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 6),
            Text(widget.story.content, maxLines: 5, overflow: TextOverflow.ellipsis),
            const SizedBox(height: 8),
            Wrap(spacing: 8, children: [
              Chip(label: Text(widget.story.category)),
              FilledButton.tonal(
                onPressed: loading
                    ? null
                    : () async {
                        setState(() => loading = true);
                        try {
                          await ref.read(storiesRepositoryProvider).ensurePremium(isPremium);
                          final result = await ref
                              .read(storiesRepositoryProvider)
                              .simplifyForChild(text: widget.story.content, age: 6);
                          if (mounted) setState(() => simplified = result);
                        } on PremiumRequiredException catch (e) {
                          if (!mounted) return;
                          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
                        } finally {
                          if (mounted) setState(() => loading = false);
                        }
                      },
                child: Text(loading ? 'Loading...' : 'Explain like I\'m 6'),
              ),
            ]),
            if (!isPremium) ...[
              const SizedBox(height: 8),
              Text('Premium required for AI explain.', style: TextStyle(color: Theme.of(context).colorScheme.primary)),
            ],
            if (simplified != null) ...[
              const SizedBox(height: 8),
              Text(simplified!, style: Theme.of(context).textTheme.bodyMedium),
            ]
          ],
        ),
      ),
    );
  }
}
