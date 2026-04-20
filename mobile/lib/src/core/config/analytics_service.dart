import 'package:firebase_analytics/firebase_analytics.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

final analyticsProvider = Provider<FirebaseAnalytics>((ref) => FirebaseAnalytics.instance);

class AnalyticsService {
  AnalyticsService(this._analytics);
  final FirebaseAnalytics _analytics;

  Future<void> logStoryCompleted(String storyId) {
    return _analytics.logEvent(name: 'story_completed', parameters: {'story_id': storyId});
  }

  Future<void> logRitualCompleted(String ritualId) {
    return _analytics.logEvent(name: 'ritual_completed', parameters: {'ritual_id': ritualId});
  }
}

final analyticsServiceProvider = Provider<AnalyticsService>((ref) {
  return AnalyticsService(ref.watch(analyticsProvider));
});
