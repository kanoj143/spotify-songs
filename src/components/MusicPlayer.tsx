import { useAudioPlayer } from '../context/AudioPlayerContext';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  Shuffle,
  Heart
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const MusicPlayer = () => {
  const {
    currentSong,
    isPlaying,
    volume,
    isMuted,
    currentTime,
    duration,
    isShuffled,
    repeatMode,
    togglePlay,
    playNext,
    playPrevious,
    setVolume,
    toggleMute,
    seek,
    toggleShuffle,
    setRepeatMode,
  } = useAudioPlayer();

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);

  useEffect(() => {
    if (currentSong) {
      checkIfFavorite();
    }
  }, [currentSong]);

  const checkIfFavorite = async () => {
    if (!currentSong) return;

    try {
      const { data } = await supabase
        .from('favorites')
        .select('id')
        .eq('song_id', currentSong.id)
        .maybeSingle();

      if (data) {
        setIsFavorite(true);
        setFavoriteId((data as { id: string }).id);
      } else {
        setIsFavorite(false);
        setFavoriteId(null);
      }
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!currentSong) return;

    try {
      if (isFavorite && favoriteId) {
        await supabase
          .from('favorites')
          .delete()
          .eq('id', favoriteId);
        setIsFavorite(false);
        setFavoriteId(null);
      } else {
        const { data } = await supabase
          .from('favorites')
          .insert({ song_id: currentSong.id, user_id: null } as any)
          .select()
          .single();

        if (data) {
          setIsFavorite(true);
          setFavoriteId((data as { id: string }).id);
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleRepeatClick = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  if (!currentSong) {
    return null;
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-gray-200 dark:border-slate-700 z-50">
      <div className="max-w-screen-2xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <img
              src={currentSong.cover_url}
              alt={currentSong.title}
              className="w-14 h-14 rounded-lg object-cover shadow-lg"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {currentSong.title}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                {currentSong.artist}
              </p>
            </div>
            <button
              onClick={toggleFavorite}
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors"
            >
              <Heart
                size={18}
                className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-400'}
              />
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 flex-1 max-w-2xl">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={toggleShuffle}
                className={`hidden sm:flex items-center justify-center w-8 h-8 rounded-full transition-colors ${isShuffled
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-800'
                  }`}
              >
                <Shuffle size={16} />
              </button>

              <button
                onClick={playPrevious}
                className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors text-gray-700 dark:text-gray-300"
              >
                <SkipBack size={20} fill="currentColor" />
              </button>

              <button
                onClick={togglePlay}
                className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl text-white"
              >
                {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-0.5" />}
              </button>

              <button
                onClick={playNext}
                className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors text-gray-700 dark:text-gray-300"
              >
                <SkipForward size={20} fill="currentColor" />
              </button>

              <button
                onClick={handleRepeatClick}
                className={`hidden sm:flex items-center justify-center w-8 h-8 rounded-full transition-colors ${repeatMode !== 'off'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-800'
                  }`}
              >
                {repeatMode === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
              </button>
            </div>

            <div className="flex items-center gap-2 w-full">
              <span className="text-xs text-gray-600 dark:text-gray-400 w-10 text-right">
                {formatTime(currentTime)}
              </span>
              <div className="flex-1 h-1.5 bg-gray-300 dark:bg-slate-700 rounded-full overflow-hidden cursor-pointer group"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const percentage = x / rect.width;
                  seek(percentage * duration);
                }}
              >
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400 w-10">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-3 flex-1 justify-end">
            <button
              onClick={toggleMute}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-24 accent-emerald-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
