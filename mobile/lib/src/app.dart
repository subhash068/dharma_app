import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/network/firebase_providers.dart';
import 'core/router/app_router.dart';
import 'core/theme/theme.dart';

class RootsApp extends ConsumerWidget {
  const RootsApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final init = ref.watch(firebaseInitializerProvider);
    final router = ref.watch(appRouterProvider);

    return init.when(
      data: (_) => MaterialApp.router(
        title: 'Roots Learning App',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light(),
        routerConfig: router,
      ),
      loading: () => MaterialApp(
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light(),
        home: const Scaffold(body: Center(child: CircularProgressIndicator())),
      ),
      error: (error, _) => MaterialApp(
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light(),
        home: Scaffold(body: Center(child: Text('Init error: $error'))),
      ),
    );
  }
}
