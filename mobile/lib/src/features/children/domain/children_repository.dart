import 'child_profile.dart';

abstract class ChildrenRepository {
  Stream<List<ChildProfile>> watchChildren(String parentId);
  Future<void> addChild(ChildProfile child);
}
