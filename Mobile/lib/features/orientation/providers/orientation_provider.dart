import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/api/api_client.dart';

// ── Constantes ────────────────────────────────────────────
const kSeries = [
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
];

const kSeriesLabels = {
  'A1': 'A1 — Lettres, Philosophie',
  'A2': 'A2 — Lettres, Langues',
  'B': 'B — Economie, Sciences Sociales',
  'C': 'C — Mathématiques, Sciences Physiques',
  'D': 'D — Sciences de la Vie et de la Terre',
  'E': 'E — Mathématiques, Technologie',
  'F1': 'F1 — Mécanique',
  'F2': 'F2 — Electronique',
  'F3': 'F3 — Electrotechnique',
  'F4': 'F4 — Génie Civil',
  'G1': 'G1 — Administration',
  'G2': 'G2 — Comptabilité',
  'G3': 'G3 — Commerce',
};

const kNotesParSerie = {
  'A1': ['Français', 'Hist-Géo', 'Philo'],
  'A2': ['Français', 'Hist-Géo', 'Anglais'],
  'B': ['Economie', 'Français', 'Maths'],
  'C': ['Maths', 'PCT', 'SVT'],
  'D': ['SVT', 'Maths', 'PCT'],
  'E': ['Maths', 'PCT', 'Français'],
  'F1': ['Maths', 'PCT', 'Français'],
  'F2': ['Maths', 'PCT', 'Français'],
  'F3': ['Maths', 'PCT', 'Français'],
  'F4': ['Maths', 'PCT', 'Français'],
  'G1': ['Etude de cas', 'Français', 'Anglais'],
  'G2': ['Etude de cas', 'Français', 'Anglais'],
  'G3': ['Etude de cas', 'Français', 'Anglais'],
};

// ── State ─────────────────────────────────────────────────
class OrientationState {
  final int currentStep;
  final String serie;
  final Map<String, double> notes;
  final String dateNaissance;
  final int anneeBac;
  final List<String> filieresChoisies;
  final bool isHandicape;
  final bool consentementApdp;
  final bool loading;
  final String? error;
  final Map<String, dynamic>? resultat;

  const OrientationState({
    this.currentStep = 1,
    this.serie = '',
    this.notes = const {},
    this.dateNaissance = '',
    this.anneeBac = 2024,
    this.filieresChoisies = const [],
    this.isHandicape = false,
    this.consentementApdp = false,
    this.loading = false,
    this.error,
    this.resultat,
  });

  bool get canNext {
    switch (currentStep) {
      case 1:
        return serie.isNotEmpty;
      case 2:
        final matieres = kNotesParSerie[serie] ?? [];
        return matieres.every((m) => (notes[m] ?? -1) >= 0) &&
            dateNaissance.isNotEmpty &&
            consentementApdp;
      case 3:
        return filieresChoisies.isNotEmpty;
      default:
        return false;
    }
  }

  OrientationState copyWith({
    int? currentStep,
    String? serie,
    Map<String, double>? notes,
    String? dateNaissance,
    int? anneeBac,
    List<String>? filieresChoisies,
    bool? isHandicape,
    bool? consentementApdp,
    bool? loading,
    String? error,
    Map<String, dynamic>? resultat,
    bool clearError = false,
  }) =>
      OrientationState(
        currentStep: currentStep ?? this.currentStep,
        serie: serie ?? this.serie,
        notes: notes ?? this.notes,
        dateNaissance: dateNaissance ?? this.dateNaissance,
        anneeBac: anneeBac ?? this.anneeBac,
        filieresChoisies: filieresChoisies ?? this.filieresChoisies,
        isHandicape: isHandicape ?? this.isHandicape,
        consentementApdp: consentementApdp ?? this.consentementApdp,
        loading: loading ?? this.loading,
        error: clearError ? null : (error ?? this.error),
        resultat: resultat ?? this.resultat,
      );
}

// ── Notifier ──────────────────────────────────────────────
final orientationProvider =
    NotifierProvider<OrientationNotifier, OrientationState>(
  OrientationNotifier.new,
);

class OrientationNotifier extends Notifier<OrientationState> {
  @override
  OrientationState build() => const OrientationState();

  ApiClient get _api => ref.read(apiClientProvider);

  void setSerie(String s) =>
      state = state.copyWith(serie: s, currentStep: 2, notes: {});
  void setNote(String m, double v) =>
      state = state.copyWith(notes: {...state.notes, m: v});
  void setDateNaissance(String d) => state = state.copyWith(dateNaissance: d);
  void setAnneeBac(int a) => state = state.copyWith(anneeBac: a);
  void setIsHandicape(bool v) => state = state.copyWith(isHandicape: v);
  void setConsentement(bool v) => state = state.copyWith(consentementApdp: v);
  void goToStep(int s) => state = state.copyWith(currentStep: s);

  void addFiliere(String f) {
    if (state.filieresChoisies.contains(f) ||
        state.filieresChoisies.length >= 3) return;
    state = state.copyWith(filieresChoisies: [...state.filieresChoisies, f]);
  }

  void removeFiliere(String f) => state = state.copyWith(
      filieresChoisies: state.filieresChoisies.where((x) => x != f).toList());

  void reset() => state = const OrientationState();

  Future<void> orienter() async {
    state = state.copyWith(loading: true, clearError: true);
    try {
      final res = await _api.orienter(
        serie: state.serie,
        notes: state.notes,
        dateNaissance: state.dateNaissance,
        anneeBac: state.anneeBac,
        filieresChoisies: state.filieresChoisies,
        isHandicape: state.isHandicape,
      );
      state = state.copyWith(
        resultat: res['data'] as Map<String, dynamic>,
        loading: false,
        currentStep: 4,
      );
    } catch (e) {
      state = state.copyWith(loading: false, error: e.toString());
    }
  }
}
