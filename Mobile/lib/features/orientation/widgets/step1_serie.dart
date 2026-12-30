// ── STEP 1 : Sélection de la série ────────────────────────
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../providers/orientation_provider.dart';

class Step1Serie extends ConsumerWidget {
  const Step1Serie({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state    = ref.watch(orientationProvider);
    final notifier = ref.read(orientationProvider.notifier);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Sélectionne ta série de baccalauréat',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
        const SizedBox(height: 6),
        const Text('La série détermine les matières et coefficients utilisés.',
          style: TextStyle(fontSize: 13, color: AppColors.gray500)),
        const SizedBox(height: 24),

        GridView.count(
          crossAxisCount: 4,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisSpacing: 10,
          mainAxisSpacing: 10,
          childAspectRatio: 1.1,
          children: kSeries.map((s) {
            final selected = state.serie == s;
            return GestureDetector(
              onTap: () => notifier.setSerie(s),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 150),
                decoration: BoxDecoration(
                  color: selected ? AppColors.brand500 : AppColors.white,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: selected ? AppColors.brand500 : AppColors.gray200,
                    width: selected ? 2 : 1,
                  ),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(s,
                      style: TextStyle(
                        fontSize: 18, fontWeight: FontWeight.w700,
                        color: selected ? Colors.white : AppColors.gray900,
                      )),
                  ],
                ),
              ),
            );
          }).toList(),
        ),

        if (state.serie.isNotEmpty) ...[
          const SizedBox(height: 20),
          AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.brand50,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.brand100),
            ),
            child: Row(
              children: [
                const Icon(Icons.check_circle, color: AppColors.brand500, size: 20),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    kSeriesLabels[state.serie] ?? state.serie,
                    style: const TextStyle(
                      color: AppColors.brand700, fontWeight: FontWeight.w500),
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}
