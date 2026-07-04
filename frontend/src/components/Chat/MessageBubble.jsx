import React from 'react';

const MessageBubble = ({ message, isOwn }) => {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (message.type === 'system') {
    return (
      <div className="text-center text-xs text-ink-faint py-1">{message.text}</div>
    );
  }

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} gap-1`}>
      {!isOwn && (
        <span className="text-xs text-ink-faint px-1">{message.username}</span>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm break-words ${
          isOwn
            ? 'bg-accent-gradient text-base rounded-br-md'
            : 'glass rounded-bl-md'
        }`}
      >
        {message.text}
      </div>
      <span className="text-[10px] text-ink-faint px-1">{time}</span>
    </div>
  );
};

export default MessageBubble;
