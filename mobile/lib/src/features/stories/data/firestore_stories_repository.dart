import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:cloud_functions/cloud_functions.dart';

import '../../billing/premium_gate.dart';
import '../domain/stories_repository.dart';
import '../domain/story.dart';

class FirestoreStoriesRepository implements StoriesRepository {
  FirestoreStoriesRepository(this._firestore, this._functions);

  final FirebaseFirestore _firestore;
  final FirebaseFunctions _functions;

  @override
  Future<List<Story>> fetchStories({required int limit, String? startAfterId}) async {
    Query<Map<String, dynamic>> query = _firestore
        .collection('stories_metadata')
        .orderBy('created_at', descending: true)
        .limit(limit);

    if (startAfterId != null) {
      final doc = await _firestore.collection('stories_metadata').doc(startAfterId).get();
      query = query.startAfterDocument(doc);
    }

    final metadataSnap = await query.get();
    final result = <Story>[];

    for (final doc in metadataSnap.docs) {
      final contentDoc = await _firestore.collection('stories_content').doc(doc.id).get();
      if (contentDoc.exists) {
        result.add(
          Story.fromMetadataAndContent(metadata: doc.data(), content: contentDoc.data() ?? {}),
        );
      }
    }
    return result;
  }

  @override
  Future<String> simplifyForChild({required String text, required int age}) async {
    final callable = _functions.httpsCallable('aiAssist');
    final response = await callable.call({
      'useCase': 'simplify',
      'payload': {'text': text, 'age': age}
    });
    return (response.data as Map)['content'] as String;
  }

  @override
  Future<void> ensurePremium(bool isPremium) async {
    if (!isPremium) {
      throw const PremiumRequiredException('AI explain feature is premium. Upgrade to continue.');
    }
  }
}
