import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_client.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_widgets.dart';

// ── Providers de filtre ───────────────────────────────────
final searchQueryProvider = StateProvider.autoDispose<String>((ref) => '');
final filterUnivProvider = StateProvider.autoDispose<String>((ref) => '');
final filterSerieProvider = StateProvider.autoDispose<String>((ref) => '');
final filterModeProvider = StateProvider.autoDispose<String>((ref) => '');
final pageOffsetProvider = StateProvider.autoDispose<int>((ref) => 0);

const int _pageSize = 20;

final filieresPageProvider =
    FutureProvider.autoDispose<Map<String, dynamic>>((ref) {
  final api = ref.read(apiClientProvider);
  final q = ref.watch(searchQueryProvider);
  final univ = ref.watch(filterUnivProvider);
  final serie = ref.watch(filterSerieProvider);
  final mode = ref.watch(filterModeProvider);
  final offset = ref.watch(pageOffsetProvider);
  return api.getFilieres(
    q: q.isEmpty ? null : q,
    universite: univ.isEmpty ? null : univ,
    serie: serie.isEmpty ? null : serie,
    mode: mode.isEmpty ? null : mode,
    limit: _pageSize,
    offset: offset,
  );
});

class FilieresScreen extends ConsumerWidget {
  const FilieresScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = AppLocalizations.of(context);
    final filAsync = ref.watch(filieresPageProvider);
    final offset = ref.watch(pageOffsetProvider);

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(l.filieresTitle),
            Text(l.filieresSubtitle,
                style: const TextStyle(
                    fontSize: 11,
                    color: AppColors.gray400,
                    fontWeight: FontWeight.w400)),
          ],
        ),
      ),
      body: Column(
        children: [
          // Filtres
          _FiltersBar(),

          // Résultats
          Expanded(
            child: filAsync.when(
              loading: () => const Center(child: AppSpinner()),
              error: (e, _) => AppErrorWidget(
                message: e.toString(),
                onRetry: () => ref.refresh(filieresPageProvider),
              ),
              data: (data) {
                final filieres = (data['data'] as List<dynamic>?) ?? [];
                final total = data['total'] as int? ?? 0;

                if (filieres.isEmpty) {
                  return Center(
                    child: Text(l.noResults,
                        style: const TextStyle(color: AppColors.gray400)),
                  );
                }

                return Column(
                  children: [
                    // Compteur
                    Padding(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 16, vertical: 8),
                      child: Row(
                        children: [
                          Text('$total filière${total > 1 ? 's' : ''}',
                              style: const TextStyle(
                                  fontSize: 12, color: AppColors.gray500)),
                          const Spacer(),
                          Text(
                              'Page ${offset ~/ _pageSize + 1}/${(total / _pageSize).ceil()}',
                              style: const TextStyle(
                                  fontSize: 12, color: AppColors.gray400)),
                        ],
                      ),
                    ),

                    // Liste
                    Expanded(
                      child: ListView.separated(
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                        itemCount: filieres.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 8),
                        itemBuilder: (ctx, i) => _FiliereCard(
                            filiere: filieres[i] as Map<String, dynamic>),
                      ),
                    ),

                    // Pagination
                    if (total > _pageSize)
                      _PaginationBar(total: total, offset: offset),
                  ],
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _FiltersBar extends ConsumerStatefulWidget {
  @override
  ConsumerState<_FiltersBar> createState() => _FiltersBarState();
}

class _FiltersBarState extends ConsumerState<_FiltersBar> {
  bool _expanded = false;

  @override
  Widget build(BuildContext context) {
    final l = AppLocalizations.of(context);
    final serie = ref.watch(filterSerieProvider);
    final mode = ref.watch(filterModeProvider);

    return Container(
      color: AppColors.white,
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
      child: Column(
        children: [
          // Barre de recherche
          Row(
            children: [
              Expanded(
                child: TextField(
                  decoration: InputDecoration(
                    hintText: l.searchHint,
                    prefixIcon: const Icon(Icons.search,
                        color: AppColors.gray400, size: 18),
                    contentPadding: const EdgeInsets.symmetric(vertical: 10),
                  ),
                  onChanged: (v) {
                    ref.read(searchQueryProvider.notifier).state = v;
                    ref.read(pageOffsetProvider.notifier).state = 0;
                  },
                ),
              ),
              const SizedBox(width: 8),
              IconButton(
                icon: Icon(
                  _expanded ? Icons.tune : Icons.tune_outlined,
                  color: (serie.isNotEmpty || mode.isNotEmpty)
                      ? AppColors.brand500
                      : AppColors.gray400,
                ),
                onPressed: () => setState(() => _expanded = !_expanded),
              ),
            ],
          ),

          // Filtres étendus
          if (_expanded) ...[
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    value: serie.isEmpty ? null : serie,
                    decoration: const InputDecoration(
                      labelText: 'Série',
                      contentPadding:
                          EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    ),
                    items: [
                      const DropdownMenuItem(value: '', child: Text('Toutes')),
                      ...[
                        'A1',
                        'A2',
                        'B',
                        'C',
                        'D',
                        'E',
                        'F1',
                        'F2',
                        'F3',
                        'F4',
                        'G1',
                        'G2',
                        'G3'
                      ].map((s) =>
                          DropdownMenuItem(value: s, child: Text('Série $s'))),
                    ],
                    onChanged: (v) {
                      ref.read(filterSerieProvider.notifier).state = v ?? '';
                      ref.read(pageOffsetProvider.notifier).state = 0;
                    },
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    value: mode.isEmpty ? null : mode,
                    decoration: const InputDecoration(
                      labelText: 'Mode',
                      contentPadding:
                          EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    ),
                    items: const [
                      DropdownMenuItem(value: '', child: Text('Tous')),
                      DropdownMenuItem(
                          value: 'Classement', child: Text('Classement')),
                      DropdownMenuItem(
                          value: 'Concours', child: Text('Concours')),
                    ],
                    onChanged: (v) {
                      ref.read(filterModeProvider.notifier).state = v ?? '';
                      ref.read(pageOffsetProvider.notifier).state = 0;
                    },
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

class _FiliereCard extends StatefulWidget {
  final Map<String, dynamic> filiere;
  const _FiliereCard({required this.filiere});

  @override
  State<_FiliereCard> createState() => _FiliereCardState();
}

class _FiliereCardState extends State<_FiliereCard> {
  bool _expanded = false;

  @override
  Widget build(BuildContext context) {
    final f = widget.filiere;
    final series = (f['series_json'] as List<dynamic>?)?.cast<String>() ?? [];
    final debouches =
        (f['debouches_json'] as List<dynamic>?)?.cast<String>() ?? [];

    return AppCard(
      padding: EdgeInsets.zero,
      child: Column(
        children: [
          // En-tête
          InkWell(
            onTap: () => setState(() => _expanded = !_expanded),
            borderRadius: BorderRadius.circular(16),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: AppColors.brand50,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Icon(Icons.school_outlined,
                        color: AppColors.brand500, size: 18),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(f['filiere'] as String? ?? '',
                            style: const TextStyle(
                                fontSize: 13, fontWeight: FontWeight.w600),
                            maxLines: 2),
                        const SizedBox(height: 2),
                        Text(f['etablissement'] as String? ?? '',
                            style: const TextStyle(
                                fontSize: 11, color: AppColors.gray500),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis),
                        const SizedBox(height: 6),
                        Wrap(
                          spacing: 6,
                          runSpacing: 4,
                          children: [
                            if ((f['quota_bourse'] as int? ?? 0) > 0)
                              AppBadge.green('${f['quota_bourse']} bourses'),
                            if ((f['quota_aide_fpp'] as int? ?? 0) > 0)
                              AppBadge.blue('${f['quota_aide_fpp']} FPP'),
                            AppBadge(
                              label: f['mode_entree'] == 'Classement'
                                  ? 'Classement'
                                  : 'Concours',
                              backgroundColor: f['mode_entree'] == 'Classement'
                                  ? AppColors.amber50
                                  : AppColors.red50,
                              textColor: f['mode_entree'] == 'Classement'
                                  ? AppColors.amber700
                                  : AppColors.red600,
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  Icon(_expanded ? Icons.expand_less : Icons.expand_more,
                      color: AppColors.gray400, size: 20),
                ],
              ),
            ),
          ),

          // Détails dépliables
          if (_expanded) ...[
            const Divider(height: 1),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Séries
                  if (series.isNotEmpty) ...[
                    const Text('Séries recommandées',
                        style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: AppColors.gray500)),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 6,
                      runSpacing: 4,
                      children: series
                          .take(10)
                          .map((s) => AppBadge.brand(s))
                          .toList(),
                    ),
                    const SizedBox(height: 12),
                  ],
                  // Débouchés
                  if (debouches.isNotEmpty) ...[
                    const Text('Débouchés',
                        style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: AppColors.gray500)),
                    const SizedBox(height: 6),
                    ...debouches.take(4).map((d) => Padding(
                          padding: const EdgeInsets.only(bottom: 4),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                width: 5,
                                height: 5,
                                margin: const EdgeInsets.only(top: 5, right: 6),
                                decoration: const BoxDecoration(
                                    color: AppColors.brand500,
                                    shape: BoxShape.circle),
                              ),
                              Expanded(
                                  child: Text(d,
                                      style: const TextStyle(
                                          fontSize: 12,
                                          color: AppColors.gray700,
                                          height: 1.4))),
                            ],
                          ),
                        )),
                  ],
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _PaginationBar extends ConsumerWidget {
  final int total;
  final int offset;
  const _PaginationBar({required this.total, required this.offset});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          OutlinedButton(
            onPressed: offset == 0
                ? null
                : () => ref.read(pageOffsetProvider.notifier).state =
                    (offset - _pageSize).clamp(0, double.infinity).toInt(),
            child: const Text('← Préc.'),
          ),
          const SizedBox(width: 16),
          Text('${offset ~/ _pageSize + 1} / ${(total / _pageSize).ceil()}',
              style: const TextStyle(fontSize: 13, color: AppColors.gray500)),
          const SizedBox(width: 16),
          OutlinedButton(
            onPressed: offset + _pageSize >= total
                ? null
                : () => ref.read(pageOffsetProvider.notifier).state =
                    offset + _pageSize,
            child: const Text('Suiv. →'),
          ),
        ],
      ),
    );
  }
}
