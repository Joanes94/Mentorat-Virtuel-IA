import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_tts/flutter_tts.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/providers/app_providers.dart';
import '../providers/chat_provider.dart';

class ChatBubble extends ConsumerStatefulWidget {
  final ChatMessage message;
  final bool autoPlay;

  const ChatBubble({super.key, required this.message, this.autoPlay = false});

  @override
  ConsumerState<ChatBubble> createState() => _ChatBubbleState();
}

class _ChatBubbleState extends ConsumerState<ChatBubble> {
  final FlutterTts _tts = FlutterTts();
  bool _isPlaying = false;
  bool _showSources = false;

  bool get isAssistant => widget.message.role == 'assistant';

  @override
  void initState() {
    super.initState();
    _configureTts();
    if (widget.autoPlay) _maybeAutoPlay();
  }

  Future<void> _configureTts() async {
    await _tts.setSharedInstance(true);
    _tts.setCompletionHandler(() => setState(() => _isPlaying = false));
    _tts.setErrorHandler((msg) => setState(() => _isPlaying = false));
  }

  Future<void> _maybeAutoPlay() async {
    final ttsEnabled = ref.read(ttsEnabledProvider);
    final autoPlay   = ref.read(ttsAutoPlayProvider);
    if (ttsEnabled && autoPlay && isAssistant) {
      await Future.delayed(const Duration(milliseconds: 300));
      _speak();
    }
  }

  // Nettoie le Markdown avant lecture
  String _cleanMarkdown(String text) {
    return text
        .replaceAll(RegExp(r'#{1,6}\s'), '')
        .replaceAll(RegExp(r'\*{1,3}([^*]+)\*{1,3}'), r'$1')
        .replaceAll(RegExp(r'`{1,3}[^`]+`{1,3}'), '')
        .replaceAll(RegExp(r'\[([^\]]+)\]\([^)]+\)'), r'$1')
        .replaceAll(RegExp(r'^[-*+]\s', multiLine: true), '')
        .replaceAll(RegExp(r'---+'), '')
        .replaceAll(RegExp(r'\n{3,}'), '\n\n')
        .trim();
  }

  Future<void> _speak() async {
    final locale = ref.read(localeProvider);
    await _tts.setLanguage(locale.languageCode == 'fr' ? 'fr-FR' : 'en-US');
    await _tts.setSpeechRate(0.5);
    await _tts.speak(_cleanMarkdown(widget.message.content));
    setState(() => _isPlaying = true);
  }

  Future<void> _stop() async {
    await _tts.stop();
    setState(() => _isPlaying = false);
  }

  @override
  void dispose() {
    _tts.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ttsEnabled = ref.watch(ttsEnabledProvider);

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 16),
      child: Row(
        mainAxisAlignment: isAssistant ? MainAxisAlignment.start : MainAxisAlignment.end,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Avatar assistant
          if (isAssistant) ...[
            CircleAvatar(
              radius: 16,
              backgroundColor: AppColors.brand500,
              child: const Icon(Icons.school, size: 16, color: Colors.white),
            ),
            const SizedBox(width: 8),
          ],

          // Bulle
          Flexible(
            child: Column(
              crossAxisAlignment: isAssistant
                  ? CrossAxisAlignment.start
                  : CrossAxisAlignment.end,
              children: [
                // Contenu
                Container(
                  constraints: BoxConstraints(
                    maxWidth: MediaQuery.of(context).size.width * 0.78,
                  ),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    color: isAssistant ? AppColors.white : AppColors.brand500,
                    borderRadius: BorderRadius.only(
                      topLeft: Radius.circular(isAssistant ? 4 : 16),
                      topRight: Radius.circular(isAssistant ? 16 : 4),
                      bottomLeft: const Radius.circular(16),
                      bottomRight: const Radius.circular(16),
                    ),
                    border: isAssistant
                        ? Border.all(color: AppColors.gray100)
                        : null,
                    boxShadow: isAssistant
                        ? [BoxShadow(color: Colors.black.withOpacity(0.04),
                            blurRadius: 4, offset: const Offset(0, 1))]
                        : null,
                  ),
                  child: isAssistant
                      ? MarkdownBody(
                          data: widget.message.content,
                          styleSheet: _markdownStyle(),
                          shrinkWrap: true,
                        )
                      : Text(
                          widget.message.content,
                          style: const TextStyle(
                            color: Colors.white, fontSize: 14, height: 1.5),
                        ),
                ),

                // Barre d'actions (assistant seulement)
                if (isAssistant)
                  Padding(
                    padding: const EdgeInsets.only(top: 4, left: 4),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        // Bouton TTS
                        if (ttsEnabled)
                          GestureDetector(
                            onTap: _isPlaying ? _stop : _speak,
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(
                                color: _isPlaying
                                    ? AppColors.brand50
                                    : Colors.transparent,
                                borderRadius: BorderRadius.circular(8),
                                border: _isPlaying
                                    ? Border.all(color: AppColors.brand100)
                                    : null,
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    _isPlaying
                                        ? Icons.stop_rounded
                                        : Icons.volume_up_outlined,
                                    size: 14,
                                    color: _isPlaying
                                        ? AppColors.brand600
                                        : AppColors.gray400,
                                  ),
                                  const SizedBox(width: 4),
                                  Text(
                                    _isPlaying ? 'Stop' : 'Écouter',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: _isPlaying
                                          ? AppColors.brand600
                                          : AppColors.gray400,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),

                        // Sources
                        if (widget.message.sources.isNotEmpty) ...[
                          const SizedBox(width: 8),
                          GestureDetector(
                            onTap: () => setState(() => _showSources = !_showSources),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  _showSources
                                      ? Icons.expand_less
                                      : Icons.expand_more,
                                  size: 14, color: AppColors.gray400,
                                ),
                                Text(
                                  '${widget.message.sources.length} source'
                                  '${widget.message.sources.length > 1 ? 's' : ''}',
                                  style: const TextStyle(
                                    fontSize: 11, color: AppColors.gray400),
                                ),
                              ],
                            ),
                          ),
                        ],

                        // Timestamp
                        const Spacer(),
                        Text(
                          '${widget.message.timestamp.hour.toString().padLeft(2, '0')}:'
                          '${widget.message.timestamp.minute.toString().padLeft(2, '0')}',
                          style: const TextStyle(
                              fontSize: 10, color: AppColors.gray400),
                        ),
                      ],
                    ),
                  ),

                // Sources dépliables
                if (isAssistant && _showSources && widget.message.sources.isNotEmpty)
                  AnimatedSize(
                    duration: const Duration(milliseconds: 200),
                    child: Column(
                      children: widget.message.sources.map((src) => Container(
                        margin: const EdgeInsets.only(top: 4),
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: AppColors.gray50,
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: AppColors.gray100),
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(
                                color: AppColors.gray100,
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                '${((src['score'] as double? ?? 0) * 100).round()}%',
                                style: const TextStyle(
                                    fontSize: 10, color: AppColors.gray700),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(src['filiere'] ?? '',
                                    style: const TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w500,
                                        color: AppColors.gray800)),
                                  Text(src['universite'] ?? '',
                                    style: const TextStyle(
                                        fontSize: 10, color: AppColors.gray500)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      )).toList(),
                    ),
                  ),
              ],
            ),
          ),

          // Avatar utilisateur
          if (!isAssistant) ...[
            const SizedBox(width: 8),
            CircleAvatar(
              radius: 16,
              backgroundColor: AppColors.gray200,
              child: const Icon(Icons.person, size: 16, color: AppColors.gray600),
            ),
          ],
        ],
      ),
    );
  }

  MarkdownStyleSheet _markdownStyle() => MarkdownStyleSheet(
    p: const TextStyle(fontSize: 14, height: 1.6, color: AppColors.gray800),
    h1: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.gray900),
    h2: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: AppColors.gray900),
    h3: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.gray800),
    strong: const TextStyle(fontWeight: FontWeight.w600, color: AppColors.gray900),
    em: const TextStyle(fontStyle: FontStyle.italic, color: AppColors.gray700),
    listBullet: const TextStyle(fontSize: 14, color: AppColors.brand500),
    code: const TextStyle(
      fontFamily: 'monospace', fontSize: 12,
      backgroundColor: AppColors.gray100, color: AppColors.gray800,
    ),
    blockquoteDecoration: BoxDecoration(
      border: Border(left: BorderSide(color: AppColors.brand300, width: 3)),
      color: AppColors.brand50,
    ),
  );
}
