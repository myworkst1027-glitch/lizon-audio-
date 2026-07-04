import React, { useRef } from 'react';

const LENGTH = 6;

const RoomCodeInput = ({ value, onChange }) => {
  const inputsRef = useRef([]);
  const digits = value.padEnd(LENGTH, ' ').split('').slice(0, LENGTH);

  const setDigit = (index, char) => {
    const next = value.split('');
    next[index] = char;
    const joined = next.join('').slice(0, LENGTH).replace(/\s/g, '');
    onChange(joined.toUpperCase());
  };

  const handleChange = (index, e) => {
    const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!raw) {
      setDigit(index, '');
      return;
    }
    const char = raw.slice(-1);
    setDigit(index, char);
    if (index < LENGTH - 1) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index]?.trim() && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (text) {
      e.preventDefault();
      onChange(text.slice(0, LENGTH));
      inputsRef.current[Math.min(text.length, LENGTH) - 1]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          value={d.trim()}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          maxLength={1}
          inputMode="text"
          autoComplete="off"
          className="code-digit"
          aria-label={`Room code digit ${i + 1}`}
        />
      ))}
    </div>
  );
};

export default RoomCodeInput;
