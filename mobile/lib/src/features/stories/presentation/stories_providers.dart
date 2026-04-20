import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/firebase_providers.dart';
import '../data/firestore_stories_repository.dart';
import '../domain/stories_repository.dart';
import '../domain/story.dart';

final storiesRepositoryProvider = Provider<StoriesRepository>((ref) {
  return FirestoreStoriesRepository(ref.watch(firestoreProvider), ref.watch(functionsProvider));
});

final storiesProvider = FutureProvider<List<Story>>((ref) {
  return ref.watch(storiesRepositoryProvider).fetchStories(limit: 20);
});
