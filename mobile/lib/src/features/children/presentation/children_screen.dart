import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'children_providers.dart';

class ChildrenScreen extends ConsumerWidget {
  const ChildrenScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final asyncChildren = ref.watch(childrenProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Child Profiles')),
      body: asyncChildren.when(
        data: (children) => ListView.builder(
          itemCount: children.length,
          itemBuilder: (_, i) {
            final child = children[i];
            return ListTile(
              leading: const CircleAvatar(child: Icon(Icons.child_friendly)),
              title: Text(child.name),
              subtitle: Text('Age ${child.age} • ${child.preferredLanguage}'),
            );
          },
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
      ),
    );
  }
}
