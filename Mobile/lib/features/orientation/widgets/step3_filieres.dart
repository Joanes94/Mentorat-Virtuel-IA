import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_widgets.dart';
import '../providers/orientation_provider.dart';

// ── Providers ─────────────────────────────────────────────
final _filieresSearchProvider = StateProvider<String>((ref) => '');

final _filieresListProvider = FutureProvider.autoDispose
    .family<Map<String, dynamic>, Map<String, String>>((ref, params) {
  // keepAlive évite les re-fetches inutiles quand le widget se reconstruit
  ref.keepAlive();
  final api = ref.read(apiClientProvider);
  return api.getFilieres(
    serie: params['serie'],
    q: params['q']?.isEmpty == true ? null : params['q'],
    limit: 30,
  );
});

class Step3Filieres extends ConsumerStatefulWidget {
  const Step3Filieres({super.key});

  @override
  ConsumerState<Step3Filieres> createState() => _Step3FilieresState();
}

class _Step3FilieresState extends ConsumerState<Step3Filieres> {
  final _searchController = TextEditingController();

  // Debounce pour éviter d'envoyer une requête à chaque frappe
  DateTime? _lastSearch;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _onSearchChanged(String value) {
    _lastSearch = DateTime.now();
    final capture = _lastSearch;
    Future.delayed(const Duration(milliseconds: 500), () {
      if (_lastSearch == capture && mounted) {
        ref.read(_filieresSearchProvider.notifier).state = value;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state    = ref.watch(orientationProvider);
    final notifier = ref.read(orientationProvider.notifier);
    final search   = ref.watch(_filieresSearchProvider);

    final filieresAsync = ref.watch(_filieresListProvider({
      'serie': state.serie,
      'q': search,
    }));

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Choisis jusqu\'à 3 filières',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
        const SizedBox(height: 4),
        const Text('Maximum 3 filières (règle officielle GNO)',
          style: TextStyle(fontSize: 13, color: AppColors.gray500)),
        const SizedBox(height: 16),

        // Choix sélectionnés
        if (state.filieresChoisies.isNotEmpty) ...[
          ...state.filieresChoisies.asMap().entries.map((e) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: AppColors.brand50,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.brand100),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 12,
                  backgroundColor: AppColors.brand500,
                  child: Text(
                    '${e.key + 1}',
                    style: const TextStyle(
                      fontSize: 11,
                      color: Colors.white,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    e.value,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      color: AppColors.brand700,
                    ),
                  ),
                ),
                GestureDetector(
                  onTap: () => notifier.removeFiliere(e.value),
                  child: const Icon(
                    Icons.close,
                    size: 16,
                    color: AppColors.brand400,
                  ),
                ),
              ],
            ),
          )),
          const SizedBox(height: 12),
          const Divider(),
          const SizedBox(height: 12),
        ],

        // Barre de recherche avec debounce
        TextField(
          controller: _searchController,
          decoration: InputDecoration(
            hintText: 'Rechercher une filière...',
            prefixIcon: const Icon(Icons.search, color: AppColors.gray400),
            suffixIcon: _searchController.text.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.clear, size: 18),
                    onPressed: () {
                      _searchController.clear();
                      ref.read(_filieresSearchProvider.notifier).state = '';
                    },
                  )
                : null,
          ),
          onChanged: _onSearchChanged,
        ),
        const SizedBox(height: 12),

        // Liste des filières
        filieresAsync.when(
          loading: () => const Center(
            child: Padding(
              padding: EdgeInsets.all(32),
              child: AppSpinner(),
            ),
          ),
          error: (e, _) => AppErrorWidget(message: e.toString()),
          data: (data) {
            final filieres = (data['data'] as List<dynamic>?) ?? [];

            if (filieres.isEmpty) {
              return const Center(
                child: Padding(
                  padding: EdgeInsets.all(24),
                  child: Text(
                    'Aucune filière trouvée',
                    style: TextStyle(color: AppColors.gray400),
                  ),
                ),
              );
            }

            return Column(
              children: filieres.map<Widget>((f) {
                final filiere = f as Map<String, dynamic>;
                final name     = filiere['filiere'] as String;
                final selected = state.filieresChoisies.contains(name);
                final full     = state.filieresChoisies.length >= 3 && !selected;

                return Opacity(
                  opacity: full ? 0.4 : 1.0,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    decoration: BoxDecoration(
                      color: selected ? AppColors.brand50 : AppColors.white,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: selected
                            ? AppColors.brand200
                            : AppColors.gray100,
                      ),
                    ),
                    child: ListTile(
                      title: Text(
                        name,
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w500,
                          color: selected
                              ? AppColors.brand700
                              : AppColors.gray900,
                        ),
                      ),
                      subtitle: Text(
                        filiere['etablissement'] as String? ?? '',
                        style: const TextStyle(
                          fontSize: 11,
                          color: AppColors.gray500,
                        ),
                      ),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          if ((filiere['quota_bourse'] as int? ?? 0) > 0)
                            AppBadge.green(
                                '${filiere['quota_bourse']} bourses'),
                          const SizedBox(width: 4),
                          AppBadge(
                            label: filiere['mode_entree'] == 'Classement'
                                ? 'Class.'
                                : 'Conc.',
                            backgroundColor:
                                filiere['mode_entree'] == 'Classement'
                                    ? AppColors.blue50
                                    : AppColors.amber50,
                            textColor:
                                filiere['mode_entree'] == 'Classement'
                                    ? AppColors.blue700
                                    : AppColors.amber700,
                          ),
                          const SizedBox(width: 4),
                          Icon(
                            selected
                                ? Icons.check_circle
                                : Icons.add_circle_outline,
                            color: selected
                                ? AppColors.brand500
                                : AppColors.gray400,
                            size: 20,
                          ),
                        ],
                      ),
                      onTap: full || selected
                          ? null
                          : () => notifier.addFiliere(name),
                    ),
                  ),
                );
              }).toList(),
            );
          },
        ),
      ],
    );
  }
}