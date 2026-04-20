class ParentProfile {
  const ParentProfile({
    required this.id,
    required this.email,
    required this.role,
    required this.onboardingComplete,
    required this.isPremium,
    required this.preferredLanguage,
  });

  final String id;
  final String email;
  final String role;
  final bool onboardingComplete;
  final bool isPremium;
  final String preferredLanguage;

  factory ParentProfile.fromJson(String id, Map<String, dynamic> json) {
    return ParentProfile(
      id: id,
      email: (json['email'] as String?) ?? '',
      role: (json['role'] as String?) ?? 'parent',
      onboardingComplete: (json['onboarding_complete'] as bool?) ?? false,
      isPremium: (json['is_premium'] as bool?) ?? false,
      preferredLanguage: (json['preferred_language'] as String?) ?? 'en',
    );
  }
}
