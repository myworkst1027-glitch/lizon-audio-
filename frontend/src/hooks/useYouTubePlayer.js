import { useEffect, useRef, useState, useCallback } from 'react';

// Drift beyond this threshold (seconds) triggers a hard re-seek rather than
// a gentle rate nudge, since YouTube's iframe API doesn't expose
// playbackRate fine-tuning reliably across browsers.
const DRIFT_THRESHOLD_SECONDS = 1.5;
const DRIFT_CHECK_INTERVAL_MS = 3000;

let apiLoadPromise = null;

/**
 * Lazily injects the YouTube IFrame API script exactly once per page load.
 */
const loadYouTubeAPI = () => {
  if (window.YT?.Player) return Promise.resolve();
  if (apiLoadPromise) return apiLoadPromise;

  apiLoadPromise = new Promise((resolve) => {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = () => resolve();
  });
  return apiLoadPromise;
};

/**
 * Encapsulates a single YouTube IFrame player instance and exposes a small
 * imperative API (loadVideo/playAt/pauseAt/seekTo) plus reactive state
 * (currentTime, duration, isReady) for the UI to render.
 */
export const useYouTubePlayer = ({ containerId, onEnded, isHost }) => {
  const playerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const tickRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    loadYouTubeAPI().then(() => {
      if (cancelled) return;
      playerRef.current = new window.YT.Player(containerId, {
        height: '0',
        width: '0',
        playerVars: {
          playsinline: 1,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: () => setIsReady(true),
          onStateChange: (e) => {
            const YTState = window.YT.PlayerState;
            setIsBuffering(e.data === YTState.BUFFERING);
            if (e.data === YTState.ENDED) onEnded?.();
          },
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerId]);

  // Poll local playback time for the progress bar / timer display.
  useEffect(() => {
    tickRef.current = setInterval(() => {
      const p = playerRef.current;
      if (p && typeof p.getCurrentTime === 'function' && isReady) {
        setCurrentTime(p.getCurrentTime() || 0);
        setDuration(p.getDuration() || 0);
      }
    }, 500);
    return () => clearInterval(tickRef.current);
  }, [isReady]);

  const loadVideo = useCallback((videoId, startSeconds = 0, autoplay = true) => {
    const p = playerRef.current;
    if (!p) return;
    if (autoplay) p.loadVideoById({ videoId, startSeconds });
    else p.cueVideoById({ videoId, startSeconds });
  }, []);

  const playAt = useCallback((seconds) => {
    const p = playerRef.current;
    if (!p) return;
    if (typeof seconds === 'number') p.seekTo(seconds, true);
    p.playVideo();
  }, []);

  const pauseAt = useCallback((seconds) => {
    const p = playerRef.current;
    if (!p) return;
    p.pauseVideo();
    if (typeof seconds === 'number') p.seekTo(seconds, true);
  }, []);

  const seekTo = useCallback((seconds) => {
    playerRef.current?.seekTo(seconds, true);
  }, []);

  const setVolume = useCallback((vol) => {
    playerRef.current?.setVolume(vol);
  }, []);

  const getCurrentTime = useCallback(() => playerRef.current?.getCurrentTime?.() || 0, []);

  /**
   * Reconciles local playback against an authoritative server state
   * ({ isPlaying, currentTime, serverTime }). Called whenever a
   * playback:sync event arrives, and periodically to correct drift.
   */
  const reconcile = useCallback(
    (serverState) => {
      const p = playerRef.current;
      if (!p || !isReady) return;

      const latencyCompensation = serverState.serverTime
        ? (Date.now() - serverState.serverTime) / 1000
        : 0;
      const targetTime = serverState.currentTime + Math.max(0, latencyCompensation);
      const localTime = p.getCurrentTime?.() || 0;
      const drift = Math.abs(localTime - targetTime);

      if (serverState.isPlaying) {
        if (drift > DRIFT_THRESHOLD_SECONDS) p.seekTo(targetTime, true);
        if (p.getPlayerState?.() !== window.YT.PlayerState.PLAYING) p.playVideo();
      } else {
        p.pauseVideo();
        if (drift > 0.5) p.seekTo(targetTime, true);
      }
    },
    [isReady]
  );

  return {
    isReady, currentTime, duration, isBuffering,
    loadVideo, playAt, pauseAt, seekTo, setVolume, getCurrentTime, reconcile,
  };
};

export const DRIFT_CHECK_MS = DRIFT_CHECK_INTERVAL_MS;
export default useYouTubePlayer;
