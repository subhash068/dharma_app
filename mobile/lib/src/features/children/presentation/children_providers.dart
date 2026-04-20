import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/firebase_providers.dart';
import '../../auth/presentation/auth_providers.dart';
import '../data/firestore_children_repository.dart';
import '../domain/child_profile.dart';
import '../domain/children_repository.dart';

final childrenRepositoryProvider = Provider<ChildrenRepository>((ref) {
  return FirestoreChildrenRepository(ref.watch(firestoreProvider));
});

final childrenProvider = StreamProvider<List<ChildProfile>>((ref) {
  final uid = ref.watch(authStateProvider).value;
  if (uid == null) {
    return Stream.value([]);
  }
  return ref.watch(childrenRepositoryProvider).watchChildren(uid);
});
