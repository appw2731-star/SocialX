import React, { useEffect, useRef, useState } from 'react';
import {
  Ban,
  Check,
  CheckCheck,
  Flag,
  Image as ImageIcon,
  Mic,
  Search,
  Send,
  Smile,
  Square,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import { ConversationItem, Language, MessageItem, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/validation';

const EMOJI_PALETTE = ['👍', '❤️', '😂', '😮', '🔥', '✨', '🎉', '🙏', '👋', '😊', '🚀', '💯'];

interface MessengerViewProps {
  t: Translations;
  lang: Language;
  currentUser: UserProfile;
  usersById: Record<string, UserProfile>;
  conversations: ConversationItem[];
  activeConversationId: string | null;
  messages: MessageItem[];
  blockedIds: Set<string>;
  onSelectConversation: (convId: string) => void;
  onSendMessage: (params: {
    conversationId: string;
    recipientId: string;
    type: 'text' | 'image' | 'voice';
    text: string;
    file?: File | Blob;
    durationSec?: number;
  }) => Promise<void>;
  onTyping: (conversationId: string, isTyping: boolean) => void;
  onDeleteMessage: (conversationId: string, messageId: string) => Promise<void>;
  onBlockUser: (targetUid: string) => Promise<void>;
  onUnblockUser: (targetUid: string) => Promise<void>;
  onReportUser: (targetUser: UserProfile) => void;
}

export const MessengerView: React.FC<MessengerViewProps> = ({
  t,
  lang,
  currentUser,
  usersById,
  conversations,
  activeConversationId,
  messages,
  blockedIds,
  onSelectConversation,
  onSendMessage,
  onTyping,
  onDeleteMessage,
  onBlockUser,
  onUnblockUser,
  onReportUser,
}) => {
  const [searchText, setSearchText] = useState('');
  const [draft, setDraft] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeConv = conversations.find((c) => c.id === activeConversationId) || null;
  const partnerId = activeConv?.participantIds.find((id) => id !== currentUser.uid) || '';
  const partner = partnerId ? usersById[partnerId] : undefined;
  const isBlocked = partnerId ? blockedIds.has(partnerId) : false;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeConversationId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const filteredConversations = conversations.filter((conv) => {
    const otherId = conv.participantIds.find((id) => id !== currentUser.uid) || '';
    const other = usersById[otherId];
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (
      other?.displayName.toLowerCase().includes(q) ||
      other?.username.toLowerCase().includes(q) ||
      conv.lastMessageText.toLowerCase().includes(q)
    );
  });

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !partnerId || !draft.trim() || isBlocked) return;
    const text = draft;
    setDraft('');
    setShowEmoji(false);
    onTyping(activeConv.id, false);
    await onSendMessage({
      conversationId: activeConv.id,
      recipientId: partnerId,
      type: 'text',
      text,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConv || !partnerId || isBlocked) return;
    await onSendMessage({
      conversationId: activeConv.id,
      recipientId: partnerId,
      type: 'image',
      text: '',
      file,
    });
  };

  const startRecording = async () => {
    setVoiceError(null);
    if (!activeConv || !partnerId || isBlocked) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('Microphone recording is unavailable in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (blob.size > 0) {
          await onSendMessage({
            conversationId: activeConv.id,
            recipientId: partnerId,
            type: 'voice',
            text: '',
            file: blob,
            durationSec: Math.max(1, recordSeconds),
          });
        }
        setRecordSeconds(0);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setVoiceError('Microphone permission denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    recorderRef.current?.stop();
    setRecording(false);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[560px] lg:h-[calc(100vh-8rem)] shadow-sm">
      {/* Left Conversations Pane */}
      <div
        className={`md:col-span-4 border-r border-slate-200 dark:border-white/10 flex flex-col ${
          activeConv ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-slate-200 dark:border-white/10 space-y-3">
          <h1 className="text-lg font-bold">{t.inbox.title}</h1>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="conv-search" className="sr-only">
              {t.inbox.searchConversations}
            </label>
            <input
              id="conv-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t.inbox.searchConversations}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
          {filteredConversations.map((conv) => {
            const otherId = conv.participantIds.find((id) => id !== currentUser.uid) || '';
            const other = usersById[otherId];
            const unread = conv.unreadCounts?.[currentUser.uid] || 0;
            const selected = conv.id === activeConversationId;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full p-3.5 flex items-center gap-3 text-left transition-colors ${
                  selected ? 'bg-violet-500/10' : 'hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <Avatar
                  src={other?.photoURL}
                  name={other?.displayName || 'User'}
                  size="md"
                  online={other?.online}
                  showOnline={other?.showOnlineStatus}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold truncate">{other?.displayName || 'SocialX User'}</p>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {formatRelativeTime(conv.lastMessageAt, lang)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {conv.typingUid && conv.typingUid !== currentUser.uid
                        ? t.inbox.typing
                        : conv.lastMessageText || 'Start chatting'}
                    </p>
                    {unread > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                        {unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}

          {filteredConversations.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {t.inbox.selectConversation}
            </div>
          )}
        </div>
      </div>

      {/* Right Chat Pane */}
      <div className={`md:col-span-8 flex flex-col ${activeConv ? 'flex' : 'hidden md:flex'}`}>
        {activeConv && partner ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectConversation('')}
                  aria-label="Back to conversations"
                  className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <Avatar
                  src={partner.photoURL}
                  name={partner.displayName}
                  size="sm"
                  online={partner.online}
                  showOnline={partner.showOnlineStatus}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{partner.displayName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeConv.typingUid === partner.uid
                      ? t.inbox.typing
                      : partner.online && partner.showOnlineStatus
                        ? t.inbox.online
                        : t.inbox.offline}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void (isBlocked ? onUnblockUser(partner.uid) : onBlockUser(partner.uid))}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Ban className="w-3.5 h-3.5 text-rose-500" />
                  <span>{isBlocked ? t.inbox.unblockUser : t.inbox.blockUser}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onReportUser(partner)}
                  aria-label={t.inbox.reportUser}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <Flag className="w-3.5 h-3.5 text-amber-500" />
                </button>
              </div>
            </div>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60 dark:bg-[#070910]">
              {messages.map((msg) => {
                const mine = msg.senderId === currentUser.uid;
                return (
                  <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} group`}>
                    <div className={`max-w-[78%] space-y-1 ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                          mine
                            ? 'bg-gradient-to-br from-violet-600 to-blue-600 text-white'
                            : 'bg-white dark:bg-[#131826] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {msg.deleted ? (
                          <span className="italic opacity-70 text-xs">{t.inbox.deletedMessageText}</span>
                        ) : (
                          <>
                            {msg.type === 'image' && msg.mediaUrl && (
                              <img
                                src={msg.mediaUrl}
                                alt="Shared photo in chat"
                                referrerPolicy="no-referrer"
                                className="max-w-xs rounded-xl mb-1.5"
                              />
                            )}
                            {msg.type === 'voice' && msg.mediaUrl && (
                              <div className="space-y-1">
                                <audio controls src={msg.mediaUrl} className="max-w-[240px] h-9" />
                                {msg.durationSec !== undefined && (
                                  <span className="text-[11px] opacity-80 font-mono-tabular">
                                    {msg.durationSec}s
                                  </span>
                                )}
                              </div>
                            )}
                            {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 px-1">
                        <span>{formatRelativeTime(msg.createdAt, lang)}</span>
                        {mine && !msg.deleted && (
                          <>
                            <span aria-label={msg.seen ? t.inbox.seen : t.inbox.delivered}>
                              {msg.seen ? (
                                <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => void onDeleteMessage(activeConv.id, msg.id)}
                              aria-label={t.inbox.deleteMessage}
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-rose-400 hover:text-rose-500 transition-opacity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            {isBlocked ? (
              <div className="p-4 border-t border-slate-200 dark:border-white/10 text-center text-xs text-rose-500">
                {t.inbox.blockedNotice}
              </div>
            ) : (
              <div className="relative p-3.5 border-t border-slate-200 dark:border-white/10 space-y-2">
                {voiceError && <p className="text-xs text-rose-500">{voiceError}</p>}

                {showEmoji && (
                  <div className="absolute bottom-full left-4 mb-2 p-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131826] shadow-xl flex flex-wrap gap-1 w-64">
                    {EMOJI_PALETTE.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setDraft((prev) => prev + emoji)}
                        className="w-9 h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-lg flex items-center justify-center"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSendText} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEmoji((v) => !v)}
                    aria-label="Toggle emoji picker"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500"
                  >
                    <Smile className="w-5 h-5" />
                  </button>

                  <label
                    aria-label={t.inbox.sendImage}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
                  </label>

                  {recording ? (
                    <button
                      type="button"
                      onClick={stopRecording}
                      aria-label={t.inbox.stopRecording}
                      className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span className="font-mono-tabular">
                        {t.inbox.recording} ({recordSeconds}s)
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void startRecording()}
                      aria-label={t.inbox.recordVoice}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500"
                    >
                      <Mic className="w-5 h-5" />
                    </button>
                  )}

                  <label htmlFor="chat-message-input" className="sr-only">
                    {t.inbox.typeMessage}
                  </label>
                  <input
                    id="chat-message-input"
                    type="text"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      onTyping(activeConv.id, e.target.value.length > 0);
                    }}
                    placeholder={t.inbox.typeMessage}
                    className="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    aria-label={t.feed.send}
                    className="min-h-[40px] min-w-[44px] px-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white flex items-center justify-center disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.inbox.selectConversation}
          </div>
        )}
      </div>
    </div>
  );
};
