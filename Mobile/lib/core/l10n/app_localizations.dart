import 'package:flutter/material.dart';

class AppLocalizations {
  final Locale locale;
  AppLocalizations(this.locale);

  static AppLocalizations of(BuildContext context) =>
      Localizations.of<AppLocalizations>(context, AppLocalizations)!;

  static const delegate = _AppLocalizationsDelegate();

  bool get isFr => locale.languageCode == 'fr';

  // ── Navigation ────────────────────────────────────────────
  String get navHome        => isFr ? 'Accueil'       : 'Home';
  String get navOrientation => isFr ? 'Orientation'   : 'Orientation';
  String get navChat        => isFr ? 'Mentor'        : 'Mentor';
  String get navFilieres    => isFr ? 'Filières'      : 'Programs';

  // ── Accueil ───────────────────────────────────────────────
  String get heroTitle  => isFr ? 'Ton orientation\nguide par l\'IA' : 'Your orientation\nguided by AI';
  String get heroSub    => isFr
      ? 'Guide National d\'Orientation 2024-2025 · MESRS Bénin'
      : 'National Orientation Guide 2024-2025 · MESRS Benin';
  String get ctaStart   => isFr ? 'Commencer mon orientation' : 'Start my orientation';
  String get ctaChat    => isFr ? 'Poser une question'        : 'Ask a question';

  // ── Orientation ───────────────────────────────────────────
  String get orientationTitle => isFr ? 'Mon orientation' : 'My orientation';
  String get step1 => isFr ? 'Série'     : 'Series';
  String get step2 => isFr ? 'Notes'     : 'Grades';
  String get step3 => isFr ? 'Choix'     : 'Choices';
  String get step4 => isFr ? 'Résultats' : 'Results';
  String get selectSerie    => isFr ? 'Sélectionne ta série de baccalauréat' : 'Select your baccalauréat series';
  String get enterNotes     => isFr ? 'Saisis tes notes (sur 20)' : 'Enter your grades (out of 20)';
  String get chooseFilieres => isFr ? 'Choisis jusqu\'à 3 filières' : 'Choose up to 3 programs';
  String get maxFilieres    => isFr ? 'Maximum 3 filières (règle GNO)' : 'Maximum 3 programs (GNO rule)';
  String get consentLabel   => isFr
      ? 'J\'accepte que mes données soient utilisées pour mon orientation (APDP Bénin)'
      : 'I agree my data be used for my orientation (APDP Benin)';
  String get dateNaissance  => isFr ? 'Date de naissance' : 'Date of birth';
  String get anneeBac       => isFr ? 'Année du bac'      : 'Year of bac';
  String get isHandicape    => isFr ? 'Situation de handicap (+2 ans)' : 'Person with disability (+2 years)';
  String get calculate      => isFr ? 'Calculer mon orientation' : 'Calculate my orientation';
  String get calculating    => isFr ? 'Analyse en cours...'       : 'Analyzing...';
  String get moyenne        => isFr ? 'Moyenne de classement'     : 'Ranking average';
  String get eligibilite    => isFr ? 'Éligibilité aux allocations' : 'Scholarship eligibility';
  String get filieresCompat => isFr ? 'Filières compatibles'      : 'Compatible programs';
  String get resumeMentor   => isFr ? 'Avis du Mentor Virtuel'    : 'Virtual Mentor\'s advice';
  String get bouceLabel     => isFr ? 'Éligible à une bourse'     : 'Eligible for a scholarship';
  String get secoursLabel   => isFr ? 'Éligible à une aide'       : 'Eligible for university aid';
  String get fepLabel       => isFr ? 'Formation entièrement payante' : 'Fully paid training';
  String get next           => isFr ? 'Suivant'  : 'Next';
  String get back           => isFr ? 'Retour'   : 'Back';
  String get modify         => isFr ? 'Modifier' : 'Edit';

  // ── Chat ─────────────────────────────────────────────────
  String get chatTitle      => isFr ? 'Mentor Virtuel'                : 'Virtual Mentor';
  String get chatSubtitle   => isFr ? 'Posez vos questions'           : 'Ask your questions';
  String get chatPlaceholder => isFr ? 'Votre question...'            : 'Your question...';
  String get chatSend       => isFr ? 'Envoyer'                       : 'Send';
  String get chatThinking   => isFr ? 'Le Mentor réfléchit...'        : 'The Mentor is thinking...';
  String get chatNewChat    => isFr ? 'Nouvelle conversation'         : 'New conversation';
  String get chatSources    => isFr ? 'Sources consultées'            : 'Sources consulted';
  String get chatWelcome    => isFr
      ? 'Bonjour ! Je suis le Mentor Virtuel.\n\nJe vous aide à :\n• Choisir vos filières selon votre série\n• Calculer votre moyenne de classement\n• Vérifier votre éligibilité aux bourses\n\nQuelle est votre question ?'
      : 'Hello! I am the Virtual Mentor.\n\nI can help you:\n• Choose programs based on your series\n• Calculate your ranking average\n• Check your scholarship eligibility\n\nWhat is your question?';

  // ── Filières ─────────────────────────────────────────────
  String get filieresTitle    => isFr ? 'Catalogue des filières'   : 'Program catalog';
  String get filieresSubtitle => isFr ? '219 filières · GNO 2024-2025' : '219 programs · GNO 2024-2025';
  String get searchHint       => isFr ? 'Rechercher une filière...' : 'Search a program...';
  String get filterUni        => isFr ? 'Toutes les universités'   : 'All universities';
  String get filterSerie      => isFr ? 'Toutes les séries'        : 'All series';
  String get filterMode       => isFr ? 'Tous les modes'           : 'All modes';
  String get noResults        => isFr ? 'Aucune filière trouvée'   : 'No programs found';
  String get classement       => isFr ? 'Classement' : 'Ranking';
  String get concours         => isFr ? 'Concours'   : 'Exam';
  String get bourses          => isFr ? 'bourses'    : 'scholarships';
  String get fpp              => isFr ? 'FPP'        : 'FPP';
  String get seriesLabel      => isFr ? 'Séries recommandées'   : 'Recommended series';
  String get matieresLabel    => isFr ? 'Matières fondamentales' : 'Core subjects';
  String get debouchesLabel   => isFr ? 'Débouchés'             : 'Career paths';

  // ── Commun ────────────────────────────────────────────────
  String get loading => isFr ? 'Chargement...' : 'Loading...';
  String get error   => isFr ? 'Une erreur est survenue' : 'An error occurred';
  String get retry   => isFr ? 'Réessayer' : 'Retry';
  String get close   => isFr ? 'Fermer'    : 'Close';
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) => ['fr', 'en'].contains(locale.languageCode);

  @override
  Future<AppLocalizations> load(Locale locale) async =>
      AppLocalizations(locale);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}
