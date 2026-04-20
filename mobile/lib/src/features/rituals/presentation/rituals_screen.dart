import 'package:flutter/material.dart';

class RitualsScreen extends StatelessWidget {
  const RitualsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final steps = ['Light diya', 'Short prayer', 'Gratitude moment'];
    return Scaffold(
      appBar: AppBar(title: const Text('Daily Rituals')),
      body: ListView.builder(
        itemCount: steps.length,
        itemBuilder: (_, i) => ListTile(
          leading: CircleAvatar(child: Text('${i + 1}')),
          title: Text(steps[i]),
          trailing: const Icon(Icons.play_circle_fill),
        ),
      ),
    );
  }
}
