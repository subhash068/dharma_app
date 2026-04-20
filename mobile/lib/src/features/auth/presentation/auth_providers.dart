import 'package:google_sign_in/google_sign_in.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/firebase_providers.dart';
import '../../user/presentation/user_profile_providers.dart';
import '../data/firebase_auth_repository.dart';
import '../domain/auth_repository.dart';

final googleSignInProvider = Provider<GoogleSignIn>((ref) {
  return GoogleSignIn();
});

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return FirebaseAuthRepository(
    ref.watch(firebaseAuthProvider),
    ref.watch(googleSignInProvider),
    ref.watch(userProfileRepositoryProvider),
    ref.watch(firestoreProvider),
  );
});

final authStateProvider = StreamProvider<String?>((ref) {
  return ref.watch(authRepositoryProvider).authState();
});
