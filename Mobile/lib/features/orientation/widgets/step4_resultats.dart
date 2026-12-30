import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_widgets.dart';
import '../providers/orientation_provider.dart';

class Step4Resultats extends ConsumerWidget {
  const Step4Resultats({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state    = ref.watch(orientationProvider);
    final notifier = ref.read(orientationProvider.notifier);
    final res      = state.resultat;
    if (res == null) return const SizedBox.shrink();

    final eligibilite = res['eligibilite'] as Map<String, dynamic>?;
    final moyennes    = res['moyennes'] as List<dynamic>? ?? [];
    final filieres    = res['filieres_compatibles'] as List<dynamic>? ?? [];
    final resume      = res['resume_mentor'] as String? ?? '';

    final eligType = eligibilite?['type'] as String? ?? 'FEP';
    final eligColor = switch(eligType) {
      'bourse'  => AppColors.green600,
      'secours' => AppColors.amber600,
      _         => AppColors.red600,
    };
    final eligBg = switch(eligType) {
      'bourse'  => AppColors.green50,
      'secours' => AppColors.amber50,
      _         => AppColors.red50,
    };
    final eligLabel = switch(eligType) {
      'bourse'  => 'Éligible à une bourse',
      'secours' => 'Éligible à une aide universitaire',
      _         => 'Formation entièrement payante',
    };

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Text('Résultats',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
            const Spacer(),
            TextButton.icon(
              onPressed: notifier.reset,
              icon: const Icon(Icons.refresh, size: 14),
              label: const Text('Recommencer', style: TextStyle(fontSize: 12)),
              style: TextButton.styleFrom(foregroundColor: AppColors.gray500),
            ),
          ],
        ),
        const SizedBox(height: 16),

        // Éligibilité
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.emoji_events_outlined,
                      color: AppColors.brand500, size: 18),
                  const SizedBox(width: 8),
                  const Text('Éligibilité aux allocations',
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                ],
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.symmetric(
                    horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: eligBg,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(eligLabel,
                  style: TextStyle(
                      color: eligColor, fontWeight: FontWeight.w500,
                      fontSize: 13)),
              ),
              const SizedBox(height: 8),
              Text(eligibilite?['message'] as String? ?? '',
                style: const TextStyle(
                    fontSize: 12, color: AppColors.gray500, height: 1.5)),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Moyennes
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.trending_up,
                      color: AppColors.brand500, size: 18),
                  const SizedBox(width: 8),
                  const Text('Moyennes de classement',
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                ],
              ),
              const SizedBox(height: 12),
              ...moyennes.map((m) {
                final moyenne = m as Map<String, dynamic>;
                final moy = (moyenne['moyenne'] as num?)?.toDouble();
                final color = moy != null
                    ? (moy >= 14 ? AppColors.green600
                       : moy >= 10 ? AppColors.amber600
                       : AppColors.red600)
                    : AppColors.gray400;
                return Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(child: Text(
                            moyenne['filiere'] as String? ?? '',
                            style: const TextStyle(fontSize: 12),
                            maxLines: 1, overflow: TextOverflow.ellipsis,
                          )),
                          Text(
                            moy != null ? '${moy.toStringAsFixed(2)}/20' : '—',
                            style: TextStyle(
                              fontSize: 14, fontWeight: FontWeight.w700,
                              color: color),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      if (moy != null)
                        ClipRRect(
                          borderRadius: BorderRadius.circular(4),
                          child: LinearProgressIndicator(
                            value: moy / 20,
                            minHeight: 5,
                            backgroundColor: AppColors.gray100,
                            valueColor: AlwaysStoppedAnimation(color),
                          ),
                        ),
                    ],
                  ),
                );
              }),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Filières compatibles
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.menu_book_outlined,
                      color: AppColors.brand500, size: 18),
                  const SizedBox(width: 8),
                  Text('Filières compatibles (${filieres.length})',
                    style: const TextStyle(
                        fontSize: 14, fontWeight: FontWeight.w600)),
                ],
              ),
              const SizedBox(height: 8),
              ...filieres.take(6).map((f) {
                final filiere = f as Map<String, dynamic>;
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(filiere['filiere'] as String? ?? '',
                              style: const TextStyle(
                                  fontSize: 12, fontWeight: FontWeight.w500)),
                            Text(filiere['etablissement'] as String? ?? '',
                              style: const TextStyle(
                                  fontSize: 11, color: AppColors.gray400)),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      if ((filiere['quota_bourse'] as int? ?? 0) > 0)
                        AppBadge.green(
                            '${filiere['quota_bourse']} b.'),
                      const SizedBox(width: 4),
                      AppBadge(
                        label: filiere['mode_entree'] == 'Classement'
                            ? 'Class.' : 'Conc.',
                        backgroundColor: filiere['mode_entree'] == 'Classement'
                            ? AppColors.blue50 : AppColors.amber50,
                        textColor: filiere['mode_entree'] == 'Classement'
                            ? AppColors.blue700 : AppColors.amber700,
                      ),
                    ],
                  ),
                );
              }),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Avis du Mentor
        if (resume.isNotEmpty)
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border(
                left: const BorderSide(color: AppColors.brand500, width: 4),
                right: const BorderSide(color: AppColors.gray100),
                top: const BorderSide(color: AppColors.gray100),
                bottom: const BorderSide(color: AppColors.gray100),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(Icons.chat_outlined,
                        color: AppColors.brand500, size: 18),
                    const SizedBox(width: 8),
                    const Text('Avis du Mentor Virtuel',
                      style: TextStyle(
                          fontSize: 14, fontWeight: FontWeight.w600)),
                  ],
                ),
                const SizedBox(height: 10),
                MarkdownBody(
                  data: resume,
                  shrinkWrap: true,
                  styleSheet: MarkdownStyleSheet(
                    p: const TextStyle(fontSize: 13, height: 1.6,
                        color: AppColors.gray700),
                    strong: const TextStyle(fontWeight: FontWeight.w600),
                    listBullet: const TextStyle(color: AppColors.brand500),
                  ),
                ),
              ],
            ),
          ),
        const SizedBox(height: 20),

        // Boutons d'action
        Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () => context.go('/chat'),
                icon: const Icon(Icons.chat, size: 16),
                label: const Text('Approfondir'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: OutlinedButton.icon(
                onPressed: () => context.go('/filieres'),
                icon: const Icon(Icons.search, size: 16),
                label: const Text('Catalogue'),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
      ],
    );
  }
}
