import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';
import '../../../core/api/api_client.dart';

// ── Modèles ───────────────────────────────────────────────
class ChatMessage {
  final String id;
  final String role;
  final String content;
  final List<Map<String, dynamic>> sources;
  final DateTime timestamp;

  ChatMessage({
    required this.id,
    required this.role,
    required this.content,
    this.sources = const [],
    DateTime? timestamp,
  }) : timestamp = timestamp ?? DateTime.now();

  Map<String, dynamic> toJson() => {
        'id': id,
        'role': role,
        'content': content,
        'sources': sources,
        'timestamp': timestamp.toIso8601String(),
      };

  factory ChatMessage.fromJson(Map<String, dynamic> j) => ChatMessage(
        id: j['id'],
        role: j['role'],
        content: j['content'],
        sources: List<Map<String, dynamic>>.from(j['sources'] ?? []),
        timestamp: DateTime.parse(j['timestamp']),
      );
}

class ChatSession {
  final String id;
  final String title;
  final List<ChatMessage> messages;
  final DateTime createdAt;

  ChatSession({
    required this.id,
    required this.title,
    required this.messages,
    DateTime? createdAt,
  }) : createdAt = createdAt ?? DateTime.now();

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'messages': messages.map((m) => m.toJson()).toList(),
        'createdAt': createdAt.toIso8601String(),
      };

  factory ChatSession.fromJson(Map<String, dynamic> j) => ChatSession(
        id: j['id'],
        title: j['title'],
        messages: (j['messages'] as List)
            .map((m) => ChatMessage.fromJson(m))
            .toList(),
        createdAt: DateTime.parse(j['createdAt']),
      );
}

// ── State ─────────────────────────────────────────────────
class ChatState {
  final List<ChatMessage> messages;
  final String? sessionId;
  final bool loading;
  final String? error;
  final List<ChatSession> sessions;

  const ChatState({
    this.messages = const [],
    this.sessionId,
    this.loading = false,
    this.error,
    this.sessions = const [],
  });

  ChatState copyWith({
    List<ChatMessage>? messages,
    String? sessionId,
    bool? loading,
    String? error,
    List<ChatSession>? sessions,
    bool clearError = false,
    bool clearSession = false,
  }) =>
      ChatState(
        messages: messages ?? this.messages,
        sessionId: clearSession ? null : (sessionId ?? this.sessionId),
        loading: loading ?? this.loading,
        error: clearError ? null : (error ?? this.error),
        sessions: sessions ?? this.sessions,
      );
}

// ── Notifier ──────────────────────────────────────────────
final chatProvider = NotifierProvider<ChatNotifier, ChatState>(
  ChatNotifier.new,
);

class ChatNotifier extends Notifier<ChatState> {
  @override
  ChatState build() {
    _loadSessions();
    return const ChatState();
  }

  ApiClient get _api => ref.read(apiClientProvider);

  Future<void> _loadSessions() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('chat_sessions');
    if (raw != null) {
      final list = (jsonDecode(raw) as List)
          .map((s) => ChatSession.fromJson(s))
          .toList();
      state = state.copyWith(sessions: list);
    }
  }

  Future<void> _saveSessions() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('chat_sessions',
        jsonEncode(state.sessions.map((s) => s.toJson()).toList()));
  }

  void initWelcome(String welcomeText) {
    if (state.messages.isEmpty) {
      state = state.copyWith(messages: [
        ChatMessage(id: 'welcome', role: 'assistant', content: welcomeText),
      ]);
    }
  }

  Future<void> sendMessage(String text) async {
    if (text.trim().isEmpty || state.loading) return;

    final userMsg = ChatMessage(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      role: 'user',
      content: text,
    );

    state = state.copyWith(
      messages: [...state.messages, userMsg],
      loading: true,
      clearError: true,
    );

    try {
      final res = await _api.sendMessage(
        message: text,
        sessionId: state.sessionId,
      );

      final sessionId = state.sessionId ?? res['session_id'] as String?;
      final assistantMsg = ChatMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        role: 'assistant',
        content: res['reponse'] as String,
        sources: List<Map<String, dynamic>>.from(res['sources'] ?? []),
      );

      state = state.copyWith(
        messages: [...state.messages, assistantMsg],
        sessionId: sessionId,
        loading: false,
      );
    } catch (e) {
      state = state.copyWith(
        loading: false,
        error: e.toString(),
        messages: [
          ...state.messages,
          ChatMessage(
            id: 'err_${DateTime.now().millisecondsSinceEpoch}',
            role: 'assistant',
            content: 'Désolé, une erreur est survenue : $e',
          )
        ],
      );
    }
  }

  Future<void> newChat(String welcomeText) async {
    _saveCurrentSession();
    if (state.sessionId != null) {
      try {
        await _api.deleteSession(state.sessionId!);
      } catch (_) {}
    }
    state = state.copyWith(
      messages: [
        ChatMessage(id: 'welcome', role: 'assistant', content: welcomeText)
      ],
      clearSession: true,
      clearError: true,
    );
  }

  void _saveCurrentSession() {
    if (state.sessionId == null || state.messages.length <= 1) return;
    final title = state.messages
        .firstWhere(
          (m) => m.role == 'user',
          orElse: () =>
              ChatMessage(id: '', role: 'user', content: 'Conversation'),
        )
        .content;
    final session = ChatSession(
      id: state.sessionId!,
      title: title.length > 50 ? '${title.substring(0, 50)}...' : title,
      messages: state.messages,
    );
    final existing = state.sessions.indexWhere((s) => s.id == session.id);
    final updated = [...state.sessions];
    if (existing >= 0)
      updated[existing] = session;
    else
      updated.insert(0, session);
    state = state.copyWith(sessions: updated.take(20).toList());
    _saveSessions();
  }

  void loadSession(String id) {
    _saveCurrentSession();
    final session = state.sessions.firstWhere((s) => s.id == id);
    state = state.copyWith(
      messages: session.messages,
      sessionId: session.id,
    );
  }

  void deleteSession(String id) {
    state = state.copyWith(
      sessions: state.sessions.where((s) => s.id != id).toList(),
    );
    _saveSessions();
  }
}
