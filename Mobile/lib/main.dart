import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'core/l10n/app_localizations.dart';
import 'core/theme/app_theme.dart';
import 'shared/providers/app_providers.dart';
import 'features/chat/screens/chat_screen.dart';
import 'features/orientation/screens/orientation_screen.dart';
import 'features/filieres/screens/filieres_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Barre de statut transparente
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
    ),
  );
  runApp(const ProviderScope(child: MentorVirtuelApp()));
}

// ── Router ────────────────────────────────────────────────
final _router = GoRouter(
  initialLocation: '/',
  routes: [
    ShellRoute(
      builder: (ctx, state, child) => _AppShell(child: child),
      routes: [
        GoRoute(path: '/', builder: (_, __) => const HomeScreen()),
        GoRoute(
            path: '/orientation',
            builder: (_, __) => const OrientationScreen()),
        GoRoute(path: '/chat', builder: (_, __) => const ChatScreen()),
        GoRoute(path: '/filieres', builder: (_, __) => const FilieresScreen()),
      ],
    ),
  ],
);

// ── App ───────────────────────────────────────────────────
class MentorVirtuelApp extends ConsumerWidget {
  const MentorVirtuelApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final locale = ref.watch(localeProvider);
    return MaterialApp.router(
      title: 'Mentor Virtuel',
      theme: AppTheme.light,
      locale: locale,
      supportedLocales: const [Locale('fr'), Locale('en')],
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      routerConfig: _router,
      debugShowCheckedModeBanner: false,
    );
  }
}

// ── Shell avec bottom navigation ──────────────────────────
class _AppShell extends ConsumerWidget {
  final Widget child;
  const _AppShell({required this.child});

  static const _tabs = ['/', '/orientation', '/chat', '/filieres'];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = AppLocalizations.of(context);
    final location = GoRouterState.of(context).matchedLocation;
    final currentIndex = _tabs.indexOf(location).clamp(0, 3);

    return Scaffold(
      body: child,
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: currentIndex,
        onTap: (i) => context.go(_tabs[i]),
        items: [
          BottomNavigationBarItem(
            icon: const Icon(Icons.home_outlined),
            activeIcon: const Icon(Icons.home),
            label: l.navHome,
          ),
          BottomNavigationBarItem(
            icon: const Icon(Icons.compass_calibration_outlined),
            activeIcon: const Icon(Icons.compass_calibration),
            label: l.navOrientation,
          ),
          BottomNavigationBarItem(
            icon: const Icon(Icons.chat_outlined),
            activeIcon: const Icon(Icons.chat),
            label: l.navChat,
          ),
          BottomNavigationBarItem(
            icon: const Icon(Icons.menu_book_outlined),
            activeIcon: const Icon(Icons.menu_book),
            label: l.navFilieres,
          ),
        ],
      ),
    );
  }
}

// ── Home Screen ───────────────────────────────────────────
class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = AppLocalizations.of(context);
    final locale = ref.watch(localeProvider);
    final ttsOn = ref.watch(ttsEnabledProvider);

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                color: AppColors.brand500,
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(Icons.school, size: 16, color: Colors.white),
            ),
            const SizedBox(width: 8),
            const Text('Mentor Virtuel',
                style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
          ],
        ),
        actions: [
          // Toggle TTS
          IconButton(
            icon: Icon(
              ttsOn ? Icons.volume_up : Icons.volume_off,
              color: ttsOn ? AppColors.brand500 : AppColors.gray400,
            ),
            onPressed: () => ref.read(ttsEnabledProvider.notifier).toggle(),
            tooltip: 'Lecture vocale',
          ),
          // Toggle langue
          TextButton(
            onPressed: () => ref.read(localeProvider.notifier).toggle(),
            child: Text(
              locale.languageCode.toUpperCase(),
              style: const TextStyle(
                  color: AppColors.brand600, fontWeight: FontWeight.w700),
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Hero
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [AppColors.brand500, AppColors.brand700],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l.heroTitle,
                      style: const TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                          height: 1.3)),
                  const SizedBox(height: 8),
                  Text(l.heroSub,
                      style: const TextStyle(
                          fontSize: 12, color: Colors.white70, height: 1.5)),
                  const SizedBox(height: 20),
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => context.go('/orientation'),
                          icon: const Icon(Icons.compass_calibration, size: 16),
                          label: Text(l.ctaStart,
                              style: const TextStyle(fontSize: 13)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.white,
                            foregroundColor: AppColors.brand600,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      OutlinedButton.icon(
                        onPressed: () => context.go('/chat'),
                        icon: const Icon(Icons.chat, size: 16),
                        label:
                            const Text('Chat', style: TextStyle(fontSize: 13)),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.white,
                          side: const BorderSide(color: Colors.white54),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Stats
            Row(
              children: [
                _StatCard('219', 'filières', AppColors.brand500),
                const SizedBox(width: 12),
                _StatCard('8', 'universités', AppColors.blue600),
                const SizedBox(width: 12),
                _StatCard('2024', 'GNO', AppColors.green600),
              ],
            ),
            const SizedBox(height: 24),

            // Features
            ...[
              (
                Icons.calculate_outlined,
                'Calcul de moyenne officiel',
                'Formule exacte du GNO p.9 avec coefficients par série.'
              ),
              (
                Icons.emoji_events_outlined,
                'Éligibilité aux bourses',
                'Vérification automatique selon âge, nationalité et handicap.'
              ),
              (
                Icons.psychology_outlined,
                'RAG sur le GNO 2024-2025',
                '219 filières indexées — réponses basées sur le guide officiel.'
              ),
              (
                Icons.volume_up_outlined,
                'Lecture vocale',
                'Écouter les réponses du Mentor à voix haute.'
              ),
            ].map((item) => Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Card(
                    child: ListTile(
                      leading: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: AppColors.brand50,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child:
                            Icon(item.$1, color: AppColors.brand500, size: 20),
                      ),
                      title: Text(item.$2,
                          style: const TextStyle(
                              fontSize: 13, fontWeight: FontWeight.w600)),
                      subtitle: Text(item.$3,
                          style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.gray500,
                              height: 1.4)),
                    ),
                  ),
                )),
          ],
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String value;
  final String label;
  final Color color;

  const _StatCard(this.value, this.label, this.color);

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 14),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.gray100),
        ),
        child: Column(
          children: [
            Text(value,
                style: TextStyle(
                    fontSize: 22, fontWeight: FontWeight.w700, color: color)),
            const SizedBox(height: 2),
            Text(label,
                style: const TextStyle(fontSize: 10, color: AppColors.gray500)),
          ],
        ),
      ),
    );
  }
}
