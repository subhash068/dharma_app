import 'package:cloud_firestore/cloud_firestore.dart';

import '../domain/child_profile.dart';
import '../domain/children_repository.dart';

class FirestoreChildrenRepository implements ChildrenRepository {
  FirestoreChildrenRepository(this._firestore);

  final FirebaseFirestore _firestore;

  @override
  Stream<List<ChildProfile>> watchChildren(String parentId) {
    return _firestore
        .collection('children')
        .where('parent_id', isEqualTo: parentId)
        .snapshots()
        .map((snap) => snap.docs.map((doc) => ChildProfile.fromJson(doc.data())).toList());
  }

  @override
  Future<void> addChild(ChildProfile child) async {
    await _firestore.collection('children').doc(child.id).set(child.toJson());
  }
}
