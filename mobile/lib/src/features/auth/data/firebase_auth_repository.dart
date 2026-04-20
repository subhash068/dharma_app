import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:google_sign_in/google_sign_in.dart';

import '../../user/domain/user_profile_repository.dart';
import '../domain/auth_repository.dart';

class FirebaseAuthRepository implements AuthRepository {
  FirebaseAuthRepository(this._auth, this._googleSignIn, this._userProfileRepository, this._firestore);

  final FirebaseAuth _auth;
  final GoogleSignIn _googleSignIn;
  final UserProfileRepository _userProfileRepository;
  final FirebaseFirestore _firestore;

  @override
  Stream<String?> authState() => _auth.authStateChanges().map((u) => u?.uid);

  @override
  Future<void> signInWithEmail(String email, String password) async {
    final cred = await _auth.signInWithEmailAndPassword(email: email, password: password);
    final user = cred.user;
    if (user != null) {
      await _userProfileRepository.ensureParentProfile(uid: user.uid, email: user.email ?? email);
    }
  }

  @override
  Future<void> signInWithGoogle() async {
    final account = await _googleSignIn.signIn();
    if (account == null) {
      throw FirebaseAuthException(code: 'aborted-by-user', message: 'Google sign-in cancelled');
    }

    final auth = await account.authentication;
    final credential = GoogleAuthProvider.credential(
      idToken: auth.idToken,
      accessToken: auth.accessToken,
    );

    final result = await _auth.signInWithCredential(credential);
    final user = result.user;
    if (user == null) {
      throw FirebaseAuthException(code: 'invalid-user', message: 'Google sign-in failed');
    }

    await _userProfileRepository.ensureParentProfile(uid: user.uid, email: user.email ?? '');
  }

  @override
  Future<void> signOut() async {
    await _googleSignIn.signOut();
    await _auth.signOut();
  }

  @override
  Future<bool> hasCompletedOnboarding(String uid) async {
    final doc = await _firestore.collection('users').doc(uid).get();
    if (!doc.exists) return false;
    return (doc.data()?['onboarding_complete'] as bool?) ?? false;
  }
}
