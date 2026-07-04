import React, { useState } from 'react';
import { HiOutlinePlus, HiOutlineLink } from 'react-icons/hi';

const AddTrackInput = ({ onAdd }) => {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    setError('');
    try {
      await onAdd(value.trim());
      setValue('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <HiOutlineLink className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Paste a YouTube link..."
            className="input-glass !pl-10"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="btn-primary !px-4 disabled:opacity-40"
          aria-label="Add to queue"
        >
          <HiOutlinePlus className="text-lg" />
        </button>
      </div>
      {error && <p className="text-accent-coral text-xs pl-1">{error}</p>}
    </form>
  );
};

export default AddTrackInput;
