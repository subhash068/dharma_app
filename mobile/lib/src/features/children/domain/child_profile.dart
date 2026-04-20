class ChildProfile {
  const ChildProfile({
    required this.id,
    required this.parentId,
    required this.name,
    required this.age,
    required this.preferredLanguage,
    required this.learningLevel,
    required this.avatar,
  });

  final String id;
  final String parentId;
  final String name;
  final int age;
  final String preferredLanguage;
  final String learningLevel;
  final String avatar;

  Map<String, dynamic> toJson() => {
        'id': id,
        'parent_id': parentId,
        'name': name,
        'age': age,
        'preferred_language': preferredLanguage,
        'learning_level': learningLevel,
        'avatar': avatar,
      };

  factory ChildProfile.fromJson(Map<String, dynamic> json) => ChildProfile(
        id: json['id'] as String,
        parentId: json['parent_id'] as String,
        name: json['name'] as String,
        age: (json['age'] as num).toInt(),
        preferredLanguage: json['preferred_language'] as String,
        learningLevel: json['learning_level'] as String,
        avatar: json['avatar'] as String? ?? '',
      );
}
