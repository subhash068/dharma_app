import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/presentation/login_screen.dart';
import '../../features/children/presentation/children_screen.dart';
import '../../features/festivals/presentation/festivals_screen.dart';
import '../../features/onboarding/presentation/onboarding_screen.dart';
import '../../features/parent/presentation/parent_dashboard_screen.dart';
import '../../features/rituals/presentation/rituals_screen.dart';
import '../../features/stories/presentation/stories_screen.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/login',
    routes: [
      GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
      GoRoute(path: '/onboarding', builder: (context, state) => const OnboardingScreen()),
      GoRoute(path: '/children', builder: (context, state) => const ChildrenScreen()),
      GoRoute(path: '/stories', builder: (context, state) => const StoriesScreen()),
      GoRoute(path: '/rituals', builder: (context, state) => const RitualsScreen()),
      GoRoute(path: '/festivals', builder: (context, state) => const FestivalsScreen()),
      GoRoute(path: '/dashboard', builder: (context, state) => const ParentDashboardScreen()),
    ],
  );
});
