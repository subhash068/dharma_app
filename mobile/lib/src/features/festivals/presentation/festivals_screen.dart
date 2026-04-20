import 'package:flutter/material.dart';

class FestivalsScreen extends StatelessWidget {
  const FestivalsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Festivals')),
      body: ListView(
        children: const [
          ListTile(title: Text('Diwali'), subtitle: Text('Festival of lights, values and gratitude')),
          ListTile(title: Text('Holi'), subtitle: Text('Festival of colors, joy and togetherness')),
          ListTile(title: Text('Navaratri'), subtitle: Text('Nine nights of devotion and discipline')),
        ],
      ),
    );
  }
}
