import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../providers/orientation_provider.dart';

class Step2Notes extends ConsumerStatefulWidget {
  const Step2Notes({super.key});

  @override
  ConsumerState<Step2Notes> createState() => _Step2NotesState();
}

class _Step2NotesState extends ConsumerState<Step2Notes> {
  DateTime? _selectedDate;

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: DateTime(2004),
      firstDate: DateTime(1985),
      lastDate: DateTime(2008),
      locale: const Locale('fr'),
      builder: (ctx, child) => Theme(
        data: Theme.of(ctx).copyWith(
          colorScheme: const ColorScheme.light(primary: AppColors.brand500),
        ),
        child: child!,
      ),
    );
    if (picked != null) {
      _selectedDate = picked;
      ref.read(orientationProvider.notifier).setDateNaissance(
        '${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}',
      );
      setState(() {});
    }
  }

  @override
  Widget build(BuildContext context) {
    final state    = ref.watch(orientationProvider);
    final notifier = ref.read(orientationProvider.notifier);
    final matieres = kNotesParSerie[state.serie] ?? [];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Saisis tes notes (sur 20)',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
        const SizedBox(height: 6),
        Text('Série ${state.serie}',
          style: const TextStyle(fontSize: 13, color: AppColors.gray500)),
        const SizedBox(height: 24),

        // Notes par matière
        ...matieres.map((matiere) {
          final note = state.notes[matiere];
          return Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(matiere,
                        style: const TextStyle(
                          fontSize: 14, fontWeight: FontWeight.w500)),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: note != null
                            ? (note >= 14 ? AppColors.green50 : AppColors.brand50)
                            : AppColors.gray100,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        note != null ? '${note.toStringAsFixed(1)}/20' : '—',
                        style: TextStyle(
                          fontSize: 13, fontWeight: FontWeight.w600,
                          color: note != null
                              ? (note >= 14 ? AppColors.green700 : AppColors.brand600)
                              : AppColors.gray400,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: SliderTheme(
                        data: SliderThemeData(
                          activeTrackColor: AppColors.brand500,
                          inactiveTrackColor: AppColors.gray200,
                          thumbColor: AppColors.brand500,
                          overlayColor: AppColors.brand500.withOpacity(0.1),
                          trackHeight: 4,
                        ),
                        child: Slider(
                          value: (note ?? 0).clamp(0, 20),
                          min: 0, max: 20, divisions: 80,
                          onChanged: (v) => notifier.setNote(
                              matiere, double.parse(v.toStringAsFixed(2))),
                        ),
                      ),
                    ),
                    SizedBox(
                      width: 60,
                      child: TextFormField(
                        initialValue: note?.toString() ?? '',
                        keyboardType: const TextInputType.numberWithOptions(
                            decimal: true),
                        inputFormatters: [
                          FilteringTextInputFormatter.allow(
                              RegExp(r'^\d{0,2}\.?\d{0,2}')),
                        ],
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 13),
                        decoration: InputDecoration(
                          contentPadding: const EdgeInsets.symmetric(
                              horizontal: 8, vertical: 8),
                          border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(8)),
                        ),
                        onChanged: (v) {
                          final d = double.tryParse(v);
                          if (d != null && d >= 0 && d <= 20) {
                            notifier.setNote(matiere, d);
                          }
                        },
                      ),
                    ),
                  ],
                ),
              ],
            ),
          );
        }),

        const Divider(height: 32),

        // Infos personnelles
        const Text('Informations personnelles',
          style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
        const SizedBox(height: 4),
        const Text('Requis pour le calcul d\'éligibilité aux bourses',
          style: TextStyle(fontSize: 12, color: AppColors.gray500)),
        const SizedBox(height: 16),

        // Date de naissance
        GestureDetector(
          onTap: _pickDate,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            decoration: BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.gray200),
            ),
            child: Row(
              children: [
                const Icon(Icons.cake_outlined,
                    color: AppColors.gray400, size: 18),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    _selectedDate != null
                        ? '${_selectedDate!.day}/${_selectedDate!.month}/${_selectedDate!.year}'
                        : 'Date de naissance',
                    style: TextStyle(
                      color: _selectedDate != null
                          ? AppColors.gray900 : AppColors.gray400,
                      fontSize: 14,
                    ),
                  ),
                ),
                const Icon(Icons.calendar_today,
                    color: AppColors.gray400, size: 16),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Année du bac
        DropdownButtonFormField<int>(
          value: state.anneeBac,
          decoration: InputDecoration(
            prefixIcon: const Icon(Icons.school_outlined,
                color: AppColors.gray400, size: 18),
            labelText: 'Année d\'obtention du bac',
            border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12)),
          ),
          items: [2024, 2025, 2026].map((y) =>
              DropdownMenuItem(value: y, child: Text('$y'))).toList(),
          onChanged: (v) => notifier.setAnneeBac(v!),
        ),
        const SizedBox(height: 12),

        // Handicap
        SwitchListTile(
          value: state.isHandicape,
          onChanged: notifier.setIsHandicape,
          title: const Text('Situation de handicap',
            style: TextStyle(fontSize: 14)),
          subtitle: const Text('Bonification de +2 ans (RG-08)',
            style: TextStyle(fontSize: 12, color: AppColors.gray500)),
          activeColor: AppColors.brand500,
          contentPadding: EdgeInsets.zero,
        ),

        // Consentement APDP
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.amber50,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFFFDE68A)),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Checkbox(
                value: state.consentementApdp,
                onChanged: (v) => notifier.setConsentement(v ?? false),
                activeColor: AppColors.brand500,
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: const Text(
                    'Consentement APDP (obligatoire) — '
                    'J\'accepte que mes notes et date de naissance soient utilisées '
                    'uniquement pour mon orientation (loi n°2017-20, Bénin).',
                    style: TextStyle(
                        fontSize: 11, color: AppColors.amber700, height: 1.5),
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
