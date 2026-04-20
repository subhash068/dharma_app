class Story {
  const Story({
    required this.id,
    required this.title,
    required this.category,
    required this.moral,
    required this.content,
  });

  final String id;
  final String title;
  final String category;
  final String moral;
  final String content;

  factory Story.fromMetadataAndContent({
    required Map<String, dynamic> metadata,
    required Map<String, dynamic> content,
  }) {
    return Story(
      id: metadata['id'] as String,
      title: metadata['title'] as String,
      category: metadata['category'] as String,
      moral: content['moral'] as String? ?? '',
      content: content['content'] as String? ?? '',
    );
  }
}
