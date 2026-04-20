class PremiumRequiredException implements Exception {
  const PremiumRequiredException(this.message);
  final String message;

  @override
  String toString() => message;
}
