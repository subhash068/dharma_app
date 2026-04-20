import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/firebase_providers.dart';
import '../../auth/presentation/auth_providers.dart';
import '../data/firestore_user_profile_repository.dart';
import '../domain/parent_profile.dart';
import '../domain/user_profile_repository.dart';

final userProfileRepositoryProvider = Provider<UserProfileRepository>((ref) {
  return FirestoreUserProfileRepository(ref.watch(firestoreProvider));
});

final parentProfileProvider = StreamProvider<ParentProfile?>((ref) {
  final uid = ref.watch(authStateProvider).value;
  if (uid == null) return Stream.value(null);
  return ref.watch(userProfileRepositoryProvider).watchParentProfile(uid);
});

final onboardingCompleteProvider = Provider<bool>((ref) {
  final profile = ref.watch(parentProfileProvider).valueOrNull;
  return profile?.onboardingComplete ?? false;
});

final premiumStatusProvider = Provider<bool>((ref) {
  final profile = ref.watch(parentProfileProvider).valueOrNull;
  return profile?.isPremium ?? false;
});
