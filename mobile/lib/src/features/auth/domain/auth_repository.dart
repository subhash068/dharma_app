abstract class AuthRepository {
  Stream<String?> authState();
  Future<void> signInWithEmail(String email, String password);
  Future<void> signInWithGoogle();
  Future<bool> hasCompletedOnboarding(String uid);
  Future<void> signOut();
}
