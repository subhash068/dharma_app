import 'package:cloud_firestore/cloud_firestore.dart';

import '../domain/parent_profile.dart';
import '../domain/user_profile_repository.dart';

class FirestoreUserProfileRepository implements UserProfileRepository {
  FirestoreUserProfileRepository(this._firestore);

  final FirebaseFirestore _firestore;

  @override
  Future<void> ensureParentProfile({required String uid, required String email}) async {
    await _firestore.collection('users').doc(uid).set({
      'email': email,
      'role': 'parent',
      'onboarding_complete': false,
      'is_premium': false,
      'preferred_language': 'en',
      'updated_at': FieldValue.serverTimestamp(),
      'created_at': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  @override
  Future<void> completeOnboarding({required String uid, required String preferredLanguage}) async {
    await _firestore.collection('users').doc(uid).set({
      'onboarding_complete': true,
      'preferred_language': preferredLanguage,
      'updated_at': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  @override
  Future<void> setPremiumStatus({required String uid, required bool isPremium}) async {
    await _firestore.collection('users').doc(uid).set({
      'is_premium': isPremium,
      'updated_at': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  @override
  Stream<ParentProfile?> watchParentProfile(String uid) {
    return _firestore.collection('users').doc(uid).snapshots().map((doc) {
      if (!doc.exists || doc.data() == null) return null;
      return ParentProfile.fromJson(doc.id, doc.data()!);
    });
  }
}
