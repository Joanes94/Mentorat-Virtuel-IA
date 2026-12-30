import 'package:flutter/material.dart';
import 'package:mentor_virtuel_mobile/core/theme/app_theme.dart';

// ── Badge coloré ──────────────────────────────────────────
class AppBadge extends StatelessWidget {
  final String label;
  final Color backgroundColor;
  final Color textColor;

  const AppBadge({
    super.key,
    required this.label,
    this.backgroundColor = AppColors.gray100,
    this.textColor = AppColors.gray700,
  });

  factory AppBadge.green(String label) => AppBadge(
        label: label,
        backgroundColor: AppColors.green50,
        textColor: AppColors.green700,
      );

  factory AppBadge.amber(String label) => AppBadge(
        label: label,
        backgroundColor: AppColors.amber50,
        textColor: AppColors.amber700,
      );

  factory AppBadge.blue(String label) => AppBadge(
        label: label,
        backgroundColor: AppColors.blue50,
        textColor: AppColors.blue700,
      );

  factory AppBadge.brand(String label) => AppBadge(
        label: label,
        backgroundColor: AppColors.brand50,
        textColor: AppColors.brand600,
      );

  factory AppBadge.red(String label) => AppBadge(
        label: label,
        backgroundColor: AppColors.red50,
        textColor: AppColors.red600,
      );

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w500,
          color: textColor,
        ),
      ),
    );
  }
}

// ── Spinner ───────────────────────────────────────────────
class AppSpinner extends StatelessWidget {
  final double size;
  const AppSpinner({super.key, this.size = 24});

  @override
  Widget build(BuildContext context) => SizedBox(
        width: size,
        height: size,
        child: const CircularProgressIndicator(
          strokeWidth: 2.5,
          valueColor: AlwaysStoppedAnimation<Color>(AppColors.brand500),
        ),
      );
}

// ── Carte de base ─────────────────────────────────────────
class AppCard extends StatelessWidget {
  final Widget child;
  final EdgeInsets? padding;
  final VoidCallback? onTap;

  const AppCard({super.key, required this.child, this.padding, this.onTap});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: padding ?? const EdgeInsets.all(16),
          child: child,
        ),
      ),
    );
  }
}

// ── Message d'erreur ──────────────────────────────────────
class AppErrorWidget extends StatelessWidget {
  final String message;
  final VoidCallback? onRetry;

  const AppErrorWidget({super.key, required this.message, this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, color: AppColors.red600, size: 48),
            const SizedBox(height: 12),
            Text(message,
                textAlign: TextAlign.center,
                style: const TextStyle(color: AppColors.gray700)),
            if (onRetry != null) ...[
              const SizedBox(height: 16),
              ElevatedButton(
                  onPressed: onRetry, child: const Text('Réessayer')),
            ],
          ],
        ),
      ),
    );
  }
}

// ── Indicateur d'étapes ───────────────────────────────────
class StepIndicator extends StatelessWidget {
  final List<String> steps;
  final int currentStep;

  const StepIndicator(
      {super.key, required this.steps, required this.currentStep});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(steps.length * 2 - 1, (i) {
        if (i.isOdd) {
          final stepIndex = i ~/ 2;
          return Expanded(
            child: Container(
              height: 2,
              color: stepIndex < currentStep - 1
                  ? AppColors.brand500
                  : AppColors.gray200,
            ),
          );
        }
        final step = i ~/ 2 + 1;
        final done = step < currentStep;
        final active = step == currentStep;
        return Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: done || active ? AppColors.brand500 : AppColors.gray200,
                border: active
                    ? Border.all(color: AppColors.brand100, width: 4)
                    : null,
              ),
              child: Center(
                child: done
                    ? const Icon(Icons.check, size: 14, color: Colors.white)
                    : Text('$step',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: active ? Colors.white : AppColors.gray500,
                        )),
              ),
            ),
            const SizedBox(height: 4),
            Text(steps[i ~/ 2],
                style: TextStyle(
                  fontSize: 10,
                  color: active ? AppColors.brand500 : AppColors.gray400,
                  fontWeight: active ? FontWeight.w600 : FontWeight.w400,
                )),
          ],
        );
      }),
    );
  }
}
