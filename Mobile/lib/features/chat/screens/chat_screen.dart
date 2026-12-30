import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/providers/app_providers.dart';
import '../providers/chat_provider.dart';
import '../widgets/chat_bubble.dart';

class ChatScreen extends ConsumerStatefulWidget {
  const ChatScreen({super.key});

  @override
  ConsumerState<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends ConsumerState<ChatScreen> {
  final _controller  = TextEditingController();
  final _scrollCtrl  = ScrollController();
  final _focusNode   = FocusNode();
  bool _showSessions = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final l = AppLocalizations.of(context);
      ref.read(chatProvider.notifier).initWelcome(l.chatWelcome);
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    _scrollCtrl.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _scrollToBottom() {
    Future.delayed(const Duration(milliseconds: 100), () {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _send() async {
    final text = _controller.text.trim();
    if (text.isEmpty) return;
    _controller.clear();
    _focusNode.unfocus();
    await ref.read(chatProvider.notifier).sendMessage(text);
    _scrollToBottom();
  }

  @override
  Widget build(BuildContext context) {
    final l        = AppLocalizations.of(context);
    final state    = ref.watch(chatProvider);
    final ttsOn    = ref.watch(ttsEnabledProvider);
    final autoPlay = ref.watch(ttsAutoPlayProvider);

    // Scroll au bas quand les messages changent
    ref.listen(chatProvider, (prev, next) {
      if (next.messages.length != (prev?.messages.length ?? 0)) {
        _scrollToBottom();
      }
    });

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(l.chatTitle),
            Text(l.chatSubtitle,
              style: const TextStyle(fontSize: 11, color: AppColors.gray400,
                  fontWeight: FontWeight.w400)),
          ],
        ),
        actions: [
          // Toggle TTS autoplay
          if (ttsOn)
            IconButton(
              icon: Icon(
                autoPlay ? Icons.volume_up : Icons.volume_off,
                color: autoPlay ? AppColors.brand500 : AppColors.gray400,
              ),
              tooltip: 'Lecture automatique',
              onPressed: () => ref.read(ttsAutoPlayProvider.notifier).toggle(),
            ),
          // Historique sessions
          Stack(
            children: [
              IconButton(
                icon: const Icon(Icons.history),
                onPressed: () => setState(() => _showSessions = !_showSessions),
              ),
              if (state.sessions.isNotEmpty)
                Positioned(
                  right: 8, top: 8,
                  child: Container(
                    width: 16, height: 16,
                    decoration: const BoxDecoration(
                      color: AppColors.brand500, shape: BoxShape.circle),
                    child: Center(
                      child: Text(
                        '${state.sessions.length > 9 ? '9+' : state.sessions.length}',
                        style: const TextStyle(fontSize: 9, color: Colors.white,
                            fontWeight: FontWeight.w700),
                      ),
                    ),
                  ),
                ),
            ],
          ),
          // Nouvelle conversation
          IconButton(
            icon: const Icon(Icons.add_comment_outlined),
            tooltip: l.chatNewChat,
            onPressed: () => ref.read(chatProvider.notifier).newChat(l.chatWelcome),
          ),
        ],
      ),
      body: Column(
        children: [
          // Panneau sessions
          if (_showSessions) _buildSessionsPanel(state, l),

          // Liste des messages
          Expanded(
            child: state.messages.isEmpty
                ? Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.school, size: 48,
                            color: AppColors.brand500),
                        const SizedBox(height: 12),
                        Text(l.chatTitle,
                          style: const TextStyle(fontSize: 16,
                              fontWeight: FontWeight.w600)),
                      ],
                    ),
                  )
                : ListView.builder(
                    controller: _scrollCtrl,
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    itemCount: state.messages.length + (state.loading ? 1 : 0),
                    itemBuilder: (ctx, i) {
                      if (i == state.messages.length) return _buildTyping();
                      final msg = state.messages[i];
                      return ChatBubble(
                        message: msg,
                        autoPlay: i == state.messages.length - 1 &&
                            msg.role == 'assistant',
                      );
                    },
                  ),
          ),

          // Questions suggérées (si première ouverture)
          if (state.messages.length <= 1 && !state.loading)
            _buildSuggestions(l),

          // Zone de saisie
          _buildInputBar(l, state),
        ],
      ),
    );
  }

  Widget _buildSessionsPanel(ChatState state, AppLocalizations l) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 200),
      height: state.sessions.isEmpty ? 80 : 200,
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(bottom: BorderSide(color: AppColors.gray100)),
      ),
      child: state.sessions.isEmpty
          ? const Center(
              child: Text('Aucune conversation sauvegardée',
                style: TextStyle(color: AppColors.gray400, fontSize: 13)))
          : ListView.builder(
              padding: const EdgeInsets.all(8),
              itemCount: state.sessions.length,
              itemBuilder: (ctx, i) {
                final s = state.sessions[i];
                return ListTile(
                  dense: true,
                  leading: const Icon(Icons.chat_bubble_outline,
                      size: 18, color: AppColors.gray400),
                  title: Text(s.title,
                    maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 13)),
                  subtitle: Text(
                    '${s.createdAt.day}/${s.createdAt.month} · '
                    '${s.messages.length} messages',
                    style: const TextStyle(fontSize: 11)),
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline,
                        size: 16, color: AppColors.gray400),
                    onPressed: () =>
                        ref.read(chatProvider.notifier).deleteSession(s.id),
                  ),
                  onTap: () {
                    ref.read(chatProvider.notifier).loadSession(s.id);
                    setState(() => _showSessions = false);
                  },
                );
              },
            ),
    );
  }

  Widget _buildTyping() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Row(
        children: [
          const CircleAvatar(
            radius: 16,
            backgroundColor: AppColors.brand500,
            child: Icon(Icons.school, size: 16, color: Colors.white),
          ),
          const SizedBox(width: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            decoration: BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.gray100),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: List.generate(3, (i) => _TypingDot(delay: i * 200)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSuggestions(AppLocalizations l) {
    final questions = l.isFr
        ? [
            'Filières pour un bac D ?',
            'Comment calculer ma moyenne ?',
            'Quelles filières ont des bourses ?',
            'Différence concours / classement ?',
          ]
        : [
            'Programs for a series D bac?',
            'How to calculate my average?',
            'Which programs have scholarships?',
            'Difference exam / ranking?',
          ];

    return Container(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
      height: 48,
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: questions.map((q) => Padding(
          padding: const EdgeInsets.only(right: 8),
          child: ActionChip(
            label: Text(q, style: const TextStyle(fontSize: 12)),
            backgroundColor: AppColors.brand50,
            labelStyle: const TextStyle(color: AppColors.brand700),
            side: const BorderSide(color: AppColors.brand100),
            onPressed: () {
              _controller.text = q;
              _send();
            },
          ),
        )).toList(),
      ),
    );
  }

  Widget _buildInputBar(AppLocalizations l, ChatState state) {
    return Container(
      padding: EdgeInsets.fromLTRB(
          16, 8, 16, MediaQuery.of(context).viewInsets.bottom + 8),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(top: BorderSide(color: AppColors.gray100)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: TextField(
              controller: _controller,
              focusNode: _focusNode,
              maxLines: 4, minLines: 1,
              textCapitalization: TextCapitalization.sentences,
              decoration: InputDecoration(
                hintText: l.chatPlaceholder,
                contentPadding: const EdgeInsets.symmetric(
                    horizontal: 16, vertical: 10),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(24),
                  borderSide: const BorderSide(color: AppColors.gray200),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(24),
                  borderSide: const BorderSide(color: AppColors.gray200),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(24),
                  borderSide: const BorderSide(
                      color: AppColors.brand500, width: 1.5),
                ),
              ),
              onSubmitted: (_) => _send(),
            ),
          ),
          const SizedBox(width: 8),
          AnimatedContainer(
            duration: const Duration(milliseconds: 150),
            child: FloatingActionButton.small(
              onPressed: state.loading ? null : _send,
              backgroundColor: state.loading
                  ? AppColors.gray200
                  : AppColors.brand500,
              elevation: 0,
              child: state.loading
                  ? const SizedBox(
                      width: 18, height: 18,
                      child: CircularProgressIndicator(
                          strokeWidth: 2, color: AppColors.gray400))
                  : const Icon(Icons.send_rounded,
                      size: 18, color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }
}

class _TypingDot extends StatefulWidget {
  final int delay;
  const _TypingDot({required this.delay});

  @override
  State<_TypingDot> createState() => _TypingDotState();
}

class _TypingDotState extends State<_TypingDot>
    with SingleTickerProviderStateMixin {
  late AnimationController _ctrl;
  late Animation<double> _anim;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this, duration: const Duration(milliseconds: 600))
      ..repeat(reverse: true);
    _anim = Tween(begin: 0.3, end: 1.0).animate(
        CurvedAnimation(parent: _ctrl, curve: Curves.easeInOut));
    Future.delayed(Duration(milliseconds: widget.delay), () {
      if (mounted) _ctrl.forward();
    });
  }

  @override
  void dispose() { _ctrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(horizontal: 2),
    child: FadeTransition(
      opacity: _anim,
      child: Container(
        width: 7, height: 7,
        decoration: const BoxDecoration(
          color: AppColors.gray400, shape: BoxShape.circle),
      ),
    ),
  );
}
