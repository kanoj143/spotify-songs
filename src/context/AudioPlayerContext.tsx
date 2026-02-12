import { createContext, useContext, useState, useRef, useEffect, ReactNode } from 'react';
import type { Song } from '../lib/types';

interface AudioPlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  currentTime: number;
  duration: number;
  playlist: Song[];
  currentIndex: number;
  isShuffled: boolean;
  repeatMode: 'off' | 'one' | 'all';
  playSong: (song: Song, playlist?: Song[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  seek: (time: number) => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: 'off' | 'one' | 'all') => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);

export const AudioPlayerProvider = ({ children }: { children: ReactNode }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playlist, setPlaylist] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'one' | 'all'>('off');
  const [originalPlaylist, setOriginalPlaylist] = useState<Song[]>([]);
  const playlistRef = useRef<Song[]>([]);
  const currentIndexRef = useRef<number>(-1);
  const repeatModeRef = useRef<'off' | 'one' | 'all'>('off');

  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    audio.addEventListener('timeupdate', () => {
      setCurrentTime(audio.currentTime);
    });

    audio.addEventListener('loadedmetadata', () => {
      setDuration(audio.duration);
    });

    audio.addEventListener('ended', () => {
      const currentRepeatMode = repeatModeRef.current;
      const currentPlaylist = playlistRef.current;
      const currentIndexValue = currentIndexRef.current;

      if (currentRepeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(console.error);
      } else if (currentRepeatMode === 'all' || currentIndexValue < currentPlaylist.length - 1) {
        playNext();
      } else {
        setIsPlaying(false);
      }
    });

    audio.volume = volume;

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const playSong = async (song: Song, newPlaylist?: Song[]) => {
    if (audioRef.current) {
      try {
        audioRef.current.src = song.audio_url;
        await audioRef.current.play();
        setCurrentSong(song);
        setIsPlaying(true);

        if (newPlaylist) {
          setPlaylist(newPlaylist);
          setOriginalPlaylist(newPlaylist);
          const index = newPlaylist.findIndex(s => s.id === song.id);
          setCurrentIndex(index);
        } else if (playlist.length > 0) {
          const index = playlist.findIndex(s => s.id === song.id);
          setCurrentIndex(index);
        }
      } catch (error) {
        console.error('Playback failed:', error);
        setIsPlaying(false);
      }
    }
  };

  const togglePlay = () => {
    if (audioRef.current && currentSong) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const playNext = () => {
    if (playlist.length === 0) return;

    let nextIndex = currentIndex + 1;
    if (nextIndex >= playlist.length) {
      nextIndex = 0;
    }

    setCurrentIndex(nextIndex);
    playSong(playlist[nextIndex]);
  };

  const playPrevious = () => {
    if (playlist.length === 0) return;

    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }

    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = playlist.length - 1;
    }

    setCurrentIndex(prevIndex);
    playSong(playlist[prevIndex]);
  };

  const setVolume = (newVolume: number) => {
    setVolumeState(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : newVolume;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleShuffle = () => {
    if (!isShuffled) {
      const shuffled = [...playlist].sort(() => Math.random() - 0.5);
      setPlaylist(shuffled);
      if (currentSong) {
        const newIndex = shuffled.findIndex(s => s.id === currentSong.id);
        setCurrentIndex(newIndex);
      }
    } else {
      setPlaylist(originalPlaylist);
      if (currentSong) {
        const newIndex = originalPlaylist.findIndex(s => s.id === currentSong.id);
        setCurrentIndex(newIndex);
      }
    }
    setIsShuffled(!isShuffled);
  };

  const value = {
    currentSong,
    isPlaying,
    volume,
    isMuted,
    currentTime,
    duration,
    playlist,
    currentIndex,
    isShuffled,
    repeatMode,
    playSong,
    togglePlay,
    playNext,
    playPrevious,
    setVolume,
    toggleMute,
    seek,
    toggleShuffle,
    setRepeatMode,
  };

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
    </AudioPlayerContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
  }
  return context;
};
