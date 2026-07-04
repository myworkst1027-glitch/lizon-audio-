import React, { useState } from 'react';
import {
  HiOutlineRewind, HiOutlineFastForward, HiOutlinePlay, HiOutlinePause,
  HiOutlineVolumeUp, HiOutlineVolumeOff,
} from 'react-icons/hi';

const PlayerControls = ({
  isHost, isPlaying, onPlayPause, onNext, onPrevious, volume, onVolumeChange, disabled,
}) => {
  const [muted, setMuted] = useState(false);
  const lastVolume = React.useRef(volume);

  const toggleMute = () => {
    if (muted) {
      onVolumeChange(lastVolume.current || 50);
      setMuted(false);
    } else {
      lastVolume.current = volume;
      onVolumeChange(0);
      setMuted(true);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 mt-5">
      <div className="flex items-center gap-2">
        <button onClick={toggleMute} className="btn-icon" aria-label="Toggle mute">
          {muted || volume === 0 ? <HiOutlineVolumeOff /> : <HiOutlineVolumeUp />}
        </button>
        <input
          type="range"
          min="0"
          max="100"
          value={muted ? 0 : volume}
          onChange={(e) => { setMuted(false); onVolumeChange(Number(e.target.value)); }}
          className="w-20 sm:w-28 accent-accent-violet"
          aria-label="Volume"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onPrevious}
          disabled={!isHost || disabled}
          className="btn-icon disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous track"
        >
          <HiOutlineRewind className="text-lg" />
        </button>
        <button
          onClick={onPlayPause}
          disabled={!isHost || disabled}
          className="btn-primary !w-14 !h-14 !rounded-full !px-0 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <HiOutlinePause className="text-2xl" /> : <HiOutlinePlay className="text-2xl ml-0.5" />}
        </button>
        <button
          onClick={onNext}
          disabled={!isHost || disabled}
          className="btn-icon disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next track"
        >
          <HiOutlineFastForward className="text-lg" />
        </button>
      </div>

      <div className="w-[104px] sm:w-[136px] hidden sm:block" aria-hidden="true" />
    </div>
  );
};

export default PlayerControls;
