import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

// ── Langue ────────────────────────────────────────────────
final localeProvider = NotifierProvider<LocaleNotifier, Locale>(
  LocaleNotifier.new,
);

class LocaleNotifier extends Notifier<Locale> {
  @override
  Locale build() {
    _load();
    return const Locale('fr');
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final lang = prefs.getString('lang') ?? 'fr';
    state = Locale(lang);
  }

  Future<void> toggle() async {
    final next = state.languageCode == 'fr' ? 'en' : 'fr';
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('lang', next);
    state = Locale(next);
  }
}

// ── TTS activé ────────────────────────────────────────────
final ttsEnabledProvider = NotifierProvider<TtsEnabledNotifier, bool>(
  TtsEnabledNotifier.new,
);

class TtsEnabledNotifier extends Notifier<bool> {
  @override
  bool build() {
    _load();
    return false;
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    state = prefs.getBool('ttsEnabled') ?? false;
  }

  Future<void> toggle() async {
    final prefs = await SharedPreferences.getInstance();
    state = !state;
    await prefs.setBool('ttsEnabled', state);
  }
}

// ── TTS lecture auto ──────────────────────────────────────
final ttsAutoPlayProvider = NotifierProvider<TtsAutoPlayNotifier, bool>(
  TtsAutoPlayNotifier.new,
);

class TtsAutoPlayNotifier extends Notifier<bool> {
  @override
  bool build() {
    _load();
    return false;
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    state = prefs.getBool('ttsAutoPlay') ?? false;
  }

  Future<void> toggle() async {
    final prefs = await SharedPreferences.getInstance();
    state = !state;
    await prefs.setBool('ttsAutoPlay', state);
  }
}
