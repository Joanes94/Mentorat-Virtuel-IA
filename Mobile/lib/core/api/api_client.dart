import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/foundation.dart';

// ── Configuration ──────────────────────────────────────────
// En développement local, utiliser l'IP de votre machine sur le réseau local.
// Android émulateur : 10.0.2.2 (alias de localhost hôte)
// iOS simulateur    : localhost ou 127.0.0.1
// Appareil physique : IP locale de votre machine (ex: 192.168.1.X)
const String _baseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue:
      'http://192.168.100.130:3000/api', // Android émulateur par défaut
); // http://10.0.2.2:3000/api

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

class ApiClient {
  late final Dio _dio;

  ApiClient() {
    _dio = Dio(BaseOptions(
      baseUrl: _baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout:
          const Duration(seconds: 60), // long pour les réponses Mistral
      headers: {'Content-Type': 'application/json'},
    ));

    // Logger en mode debug
    assert(() {
      _dio.interceptors.add(LogInterceptor(
        requestBody: true,
        responseBody: false,
        logPrint: (o) => debugPrint(o.toString()),
      ));
      return true;
    }());
  }

  // ── Filières ─────────────────────────────────────────────
  Future<Map<String, dynamic>> getFilieres({
    String? q,
    String? universite,
    String? serie,
    String? mode,
    int limit = 20,
    int offset = 0,
  }) async {
    final params = <String, dynamic>{'limit': limit, 'offset': offset};
    if (q != null && q.isNotEmpty) params['q'] = q;
    if (universite != null && universite.isNotEmpty)
      params['universite'] = universite;
    if (serie != null && serie.isNotEmpty) params['serie'] = serie;
    if (mode != null && mode.isNotEmpty) params['mode'] = mode;

    final res = await _dio.get('/filieres', queryParameters: params);
    return res.data as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> getFiliere(int id) async {
    final res = await _dio.get('/filieres/$id');
    return res.data as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> getFilieresStats() async {
    final res = await _dio.get('/filieres/stats/resume');
    return res.data as Map<String, dynamic>;
  }

  // ── Orientation ───────────────────────────────────────────
  Future<Map<String, dynamic>> calculerMoyenne({
    required String serie,
    required String filiere,
    required Map<String, double> notes,
  }) async {
    final res = await _dio.post('/orientation/moyenne', data: {
      'serie': serie,
      'filiere': filiere,
      'notes': notes,
    });
    return res.data as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> orienter({
    required String serie,
    required Map<String, double> notes,
    required String dateNaissance,
    required int anneeBac,
    required List<String> filieresChoisies,
    bool isHandicape = false,
    bool isBeninois = true,
  }) async {
    final res = await _dio.post('/orientation', data: {
      'consentement_apdp': true,
      'serie': serie,
      'notes': notes,
      'date_naissance': dateNaissance,
      'annee_bac': anneeBac,
      'filieres_choisies': filieresChoisies,
      'is_handicape': isHandicape,
      'is_beninois': isBeninois,
    });
    return res.data as Map<String, dynamic>;
  }

  // ── Chat ─────────────────────────────────────────────────
  Future<Map<String, dynamic>> sendMessage({
    required String message,
    String? sessionId,
    Map<String, String> filtres = const {},
    int nResults = 5,
  }) async {
    final res = await _dio.post('/chat', data: {
      'message': message,
      if (sessionId != null) 'session_id': sessionId,
      'filtres': filtres,
      'n_results': nResults,
    });
    return res.data as Map<String, dynamic>;
  }

  Future<void> deleteSession(String sessionId) async {
    await _dio.delete('/chat/$sessionId');
  }

  // ── Health ────────────────────────────────────────────────
  Future<bool> healthCheck() async {
    try {
      final res = await _dio.get('/health'.replaceAll('/api', ''));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }
}
