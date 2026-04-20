import 'parent_profile.dart';

abstract class UserProfileRepository {
  Future<void> ensureParentProfile({required String uid, required String email});
  Future<void> completeOnboarding({required String uid, required String preferredLanguage});
  Future<void> setPremiumStatus({required String uid, required bool isPremium});
  Stream<ParentProfile?> watchParentProfile(String uid);
}
