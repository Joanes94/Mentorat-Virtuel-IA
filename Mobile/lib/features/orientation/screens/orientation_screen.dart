import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_widgets.dart';
import '../providers/orientation_provider.dart';
import '../widgets/step1_serie.dart';
import '../widgets/step2_notes.dart';
import '../widgets/step3_filieres.dart';
import '../widgets/step4_resultats.dart';

class OrientationScreen extends ConsumerWidget {
  const OrientationScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = AppLocalizations.of(context);
    final state = ref.watch(orientationProvider);
    final notifier = ref.read(orientationProvider.notifier);

    final steps = [l.step1, l.step2, l.step3, l.step4];

    return Scaffold(
      appBar: AppBar(
        title: Text(l.orientationTitle),
        actions: [
          if (state.currentStep > 1 && state.currentStep < 4)
            TextButton(
              onPressed: notifier.reset,
              child: const Text('Recommencer',
                  style: TextStyle(color: AppColors.gray500, fontSize: 12)),
            ),
        ],
      ),
      body: Column(
        children: [
          // Indicateur d'étapes
          if (state.currentStep < 4)
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
              child:
                  StepIndicator(steps: steps, currentStep: state.currentStep),
            ),

          // Contenu
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: AnimatedSwitcher(
                duration: const Duration(milliseconds: 250),
                transitionBuilder: (child, anim) => SlideTransition(
                  position: Tween<Offset>(
                          begin: const Offset(0.05, 0), end: Offset.zero)
                      .animate(anim),
                  child: FadeTransition(opacity: anim, child: child),
                ),
                child: KeyedSubtree(
                  key: ValueKey(state.currentStep),
                  child: switch (state.currentStep) {
                    1 => const Step1Serie(),
                    2 => const Step2Notes(),
                    3 => const Step3Filieres(),
                    4 => const Step4Resultats(),
                    _ => const SizedBox.shrink(),
                  },
                ),
              ),
            ),
          ),

          // Erreur
          if (state.error != null)
            Container(
              margin: const EdgeInsets.symmetric(horizontal: 20),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.red50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFFECACA)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.error_outline,
                      color: AppColors.red600, size: 16),
                  const SizedBox(width: 8),
                  Expanded(
                      child: Text(state.error!,
                          style: const TextStyle(
                              color: AppColors.red600, fontSize: 12))),
                ],
              ),
            ),

          // Navigation
          if (state.currentStep < 4)
            Padding(
              padding: EdgeInsets.fromLTRB(
                  20, 12, 20, MediaQuery.of(context).padding.bottom + 12),
              child: Row(
                children: [
                  if (state.currentStep > 1)
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () =>
                            notifier.goToStep(state.currentStep - 1),
                        child: Text(l.back),
                      ),
                    ),
                  if (state.currentStep > 1) const SizedBox(width: 12),
                  Expanded(
                    flex: 2,
                    child: ElevatedButton(
                      onPressed: state.canNext && !state.loading
                          ? () => state.currentStep < 3
                              ? notifier.goToStep(state.currentStep + 1)
                              : notifier.orienter()
                          : null,
                      child: state.loading
                          ? Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                const AppSpinner(size: 16),
                                const SizedBox(width: 8),
                                Text(l.calculating),
                              ],
                            )
                          : Text(state.currentStep == 3 ? l.calculate : l.next),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
