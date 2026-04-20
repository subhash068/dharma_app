import 'story.dart';

abstract class StoriesRepository {
  Future<List<Story>> fetchStories({required int limit, String? startAfterId});
  Future<String> simplifyForChild({required String text, required int age});
  Future<void> ensurePremium(bool isPremium);
}
