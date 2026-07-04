import React, { useEffect, useRef, useState, useCallback } from 'react';
import { HiOutlineEmojiHappy, HiOutlinePaperAirplane } from 'react-icons/hi';
import MessageBubble from './MessageBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import { useUser } from '../../context/UserContext.jsx';

const QUICK_EMOJIS = ['😀', '😂', '🔥', '❤️', '🎶', '👍', '🙌', '😢', '😮', '💯', '🎧', '✨'];

const ChatPanel = ({ messages, typingUsers, onSend, onTyping }) => {
  const { userId } = useUser();
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const scrollRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleChange = (e) => {
    setText(e.target.value);
    onTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => onTyping(false), 1500);
  };

  const handleSubmit = useCallback(
    (e) => {
      e?.preventDefault();
      const clean = text.trim();
      if (!clean) return;
      onSend(clean);
      setText('');
      onTyping(false);
      clearTimeout(typingTimeout.current);
    },
    [text, onSend, onTyping]
  );

  const insertEmoji = (emoji) => {
    setText((t) => t + emoji);
    setShowEmoji(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1 -mr-1 pb-2">
        {messages.length === 0 && (
          <p className="text-center text-sm text-ink-faint py-12">
            No messages yet. Say hello 👋
          </p>
        )}
        {messages.map((m) => (
          <MessageBubble key={m._id || m.createdAt} message={m} isOwn={m.userId === userId} />
        ))}
      </div>

      <TypingIndicator users={typingUsers} />

      <form onSubmit={handleSubmit} className="relative flex items-center gap-2 mt-2">
        {showEmoji && (
          <div className="absolute bottom-full mb-2 left-0 glass-strong rounded-2xl p-3 grid grid-cols-6 gap-1 z-10">
            {QUICK_EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => insertEmoji(e)}
                className="text-xl hover:scale-125 transition-transform"
              >
                {e}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setShowEmoji((v) => !v)}
          className="btn-icon !w-10 !h-10 shrink-0"
          aria-label="Emoji picker"
        >
          <HiOutlineEmojiHappy />
        </button>
        <input
          value={text}
          onChange={handleChange}
          placeholder="Type a message..."
          maxLength={500}
          className="input-glass !py-2.5"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="btn-icon !w-10 !h-10 shrink-0 disabled:opacity-30"
          aria-label="Send message"
        >
          <HiOutlinePaperAirplane className="rotate-90" />
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
