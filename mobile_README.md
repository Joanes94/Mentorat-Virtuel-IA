# Mentor Virtuel Mobile — Flutter

Application mobile d'orientation post-bac pour le Bénin.  
Basée sur le Guide National d'Orientation (GNO) MESRS 2024-2025.

---

## Prérequis

- Flutter 3.x stable (`flutter --version`)
- Android Studio ou VS Code avec l'extension Flutter
- Un émulateur Android / simulateur iOS ou un appareil physique

---

## Installation

```bash
# Installer les dépendances
flutter pub get

# Vérifier la configuration
flutter doctor
```

---

## Configuration de l'URL du backend

Le backend Node.js doit être accessible depuis l'appareil.
Modifier `lib/core/api/api_client.dart` selon votre cible :

```dart
// Android émulateur (alias de localhost)
defaultValue: 'http://10.0.2.2:3000/api'

// iOS simulateur
defaultValue: 'http://localhost:3000/api'

// Appareil physique (remplacer par votre IP locale)
defaultValue: 'http://192.168.1.X:3000/api'
```

Pour trouver votre IP locale sur Windows :
```
ipconfig  →  chercher "Adresse IPv4"
```

---

## Lancement

```bash
# Lister les appareils disponibles
flutter devices

# Lancer sur un appareil spécifique
flutter run -d <device_id>

# Lancer en mode release (APK optimisé)
flutter run --release

# Build APK pour distribution
flutter build apk --release
# → build/app/outputs/flutter-apk/app-release.apk
```

---

## Architecture

```
lib/
├── main.dart                    ← App + Router + HomeScreen
├── core/
│   ├── api/api_client.dart      ← Client HTTP Dio → backend Node.js
│   ├── theme/app_theme.dart     ← Couleurs, typographie, composants
│   └── l10n/app_localizations.dart ← Traductions FR/EN
├── features/
│   ├── chat/
│   │   ├── providers/chat_provider.dart   ← État + multi-sessions
│   │   ├── screens/chat_screen.dart       ← Interface chat
│   │   └── widgets/chat_bubble.dart       ← Bulles + TTS + sources RAG
│   ├── orientation/
│   │   ├── providers/orientation_provider.dart ← État parcours guidé
│   │   ├── screens/orientation_screen.dart     ← Shell 4 étapes
│   │   └── widgets/
│   │       ├── step1_serie.dart     ← Sélection série
│   │       ├── step2_notes.dart     ← Saisie notes + slider
│   │       ├── step3_filieres.dart  ← Choix filières (max 3)
│   │       └── step4_resultats.dart ← Résultats + Markdown
│   └── filieres/
│       └── screens/filieres_screen.dart  ← Catalogue + filtres
└── shared/
    ├── providers/app_providers.dart  ← Locale + TTS (Riverpod)
    └── widgets/app_widgets.dart      ← Badge, Card, Spinner, StepIndicator
```

---

## Fonctionnalités

| Fonctionnalité | Implémentation |
|---|---|
| Parcours guidé 4 étapes | OrientationScreen + Steps 1-4 |
| Calcul moyenne RG-03/04 | Via API `/orientation/moyenne` |
| Éligibilité bourses RG-06/07/08 | Via API `/orientation` |
| Chat RAG Mistral | Via API `/chat` + multi-sessions |
| Rendu Markdown | `flutter_markdown` |
| Lecture vocale TTS | `flutter_tts` |
| Persistance sessions | `shared_preferences` |
| Bilingue FR/EN | `AppLocalizations` |
| Navigation | `go_router` + BottomNavigationBar |

---

## Permissions requises

**Android** (`android/app/src/main/AndroidManifest.xml`) :
```xml
<uses-permission android:name="android.permission.INTERNET"/>
```

**iOS** (`ios/Runner/Info.plist`) :
```xml
<key>NSMicrophoneUsageDescription</key>
<string>Lecture vocale</string>
```

---

## Notes importantes

- L'app consomme exactement les mêmes routes API que le frontend web
- Le backend doit être actif pour toutes les fonctionnalités
- En mode hors ligne, seul l'historique des sessions est accessible
- Les sessions chat sont sauvegardées localement (SharedPreferences)
