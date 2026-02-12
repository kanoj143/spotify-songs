import { useEffect, useState } from 'react';
import { Search, Play, Heart, Music } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Song } from '../lib/types';
import { useAudioPlayer } from '../context/AudioPlayerContext';

const SAMPLE_SONGS: Song[] = [
  {
    id: '1',
    title: 'Chill Vibes',
    artist: 'Electronic Dreams',
    album: 'Summer Collection',
    cover_url: 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=400',
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 354,
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Night Drive',
    artist: 'Synthwave Society',
    album: 'Neon Nights',
    cover_url: 'https://images.pexels.com/photos/1699161/pexels-photo-1699161.jpeg?auto=compress&cs=tinysrgb&w=400',
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 302,
    created_at: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Morning Coffee',
    artist: 'Jazz Collective',
    album: 'Cafe Sessions',
    cover_url: 'https://images.pexels.com/photos/1309240/pexels-photo-1309240.jpeg?auto=compress&cs=tinysrgb&w=400',
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: 276,
    created_at: new Date().toISOString()
  },
  {
    id: '4',
    title: 'Focus Flow',
    artist: 'Lo-Fi Beats',
    album: 'Study Sessions',
    cover_url: 'https://images.pexels.com/photos/1666311/pexels-photo-1666311.jpeg?auto=compress&cs=tinysrgb&w=400',
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    duration: 318,
    created_at: new Date().toISOString()
  },
  {
    id: '5',
    title: 'Summer Breeze',
    artist: 'Acoustic Tales',
    album: 'Sunset Stories',
    cover_url: 'https://images.pexels.com/photos/1035683/pexels-photo-1035683.jpeg?auto=compress&cs=tinysrgb&w=400',
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    duration: 289,
    created_at: new Date().toISOString()
  }
];

export const Library = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const { currentSong, isPlaying, playSong } = useAudioPlayer();

  useEffect(() => {
    loadSongs();
    loadFavorites();
  }, []);

  useEffect(() => {
    filterSongs();
  }, [searchQuery, songs, activeTab, favorites]);

  const loadSongs = async () => {
    try {
      const { data, error } = await supabase
        .from('songs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        setSongs(data as Song[]);
      } else {
        setSongs(SAMPLE_SONGS);
      }
    } catch (error) {
      console.error('Error loading songs:', error);
      setSongs(SAMPLE_SONGS);
    }
  };

  const loadFavorites = async () => {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('song_id');

      if (error) throw error;

      if (data) {
        setFavorites(new Set((data as { song_id: string }[]).map(f => f.song_id)));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const filterSongs = () => {
    let filtered = songs;

    if (activeTab === 'favorites') {
      filtered = songs.filter(song => favorites.has(song.id));
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        song =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query) ||
          song.album.toLowerCase().includes(query)
      );
    }

    setFilteredSongs(filtered);
  };

  const toggleFavorite = async (e: React.MouseEvent, songId: string) => {
    e.stopPropagation();

    if (favorites.has(songId)) {
      await supabase
        .from('favorites')
        .delete()
        .eq('song_id', songId);

      setFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(songId);
        return newSet;
      });
    } else {
      await supabase
        .from('favorites')
        .insert({ song_id: songId, user_id: null } as any);

      setFavorites(prev => new Set(prev).add(songId));
    }
  };

  const handlePlaySong = (song: Song) => {
    playSong(song, filteredSongs);
  };

  return (
    <div className="flex-1 overflow-y-auto pb-32">
      <div className="max-w-screen-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Your Music Library
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {songs.length} songs available
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search songs, artists, or albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>

          <div className="flex gap-2 bg-gray-200 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'all'
                ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
            >
              All Songs
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-6 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${activeTab === 'favorites'
                ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
            >
              <Heart size={16} />
              Favorites
            </button>
          </div>
        </div>

        {filteredSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Music size={64} className="text-gray-300 dark:text-gray-700 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {activeTab === 'favorites' ? 'No favorites yet' : 'No songs found'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {activeTab === 'favorites'
                ? 'Start adding songs to your favorites by clicking the heart icon'
                : 'Try adjusting your search query'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSongs.map((song) => {
              const isCurrentSong = currentSong?.id === song.id;
              const isFavorite = favorites.has(song.id);

              return (
                <div
                  key={song.id}
                  onClick={() => handlePlaySong(song)}
                  className={`group relative bg-white dark:bg-slate-800 rounded-xl p-4 cursor-pointer transition-all hover:shadow-xl hover:scale-105 border ${isCurrentSong
                    ? 'ring-2 ring-emerald-500 border-emerald-500'
                    : 'border-gray-200 dark:border-slate-700'
                    }`}
                >
                  <div className="relative mb-4">
                    <img
                      src={song.cover_url}
                      alt={song.title}
                      className="w-full aspect-square object-cover rounded-lg shadow-lg"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center shadow-xl">
                        {isCurrentSong && isPlaying ? (
                          <div className="flex gap-1 items-end h-6">
                            <div className="w-1 bg-white rounded-full animate-pulse" style={{ height: '40%' }} />
                            <div className="w-1 bg-white rounded-full animate-pulse" style={{ height: '100%', animationDelay: '0.2s' }} />
                            <div className="w-1 bg-white rounded-full animate-pulse" style={{ height: '60%', animationDelay: '0.4s' }} />
                          </div>
                        ) : (
                          <Play size={24} fill="white" className="text-white ml-0.5" />
                        )}
                      </div>
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1 truncate">
                    {song.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate mb-1">
                    {song.artist}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
                    {song.album}
                  </p>

                  <button
                    onClick={(e) => toggleFavorite(e, song.id)}
                    className="absolute top-6 right-6 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg"
                  >
                    <Heart
                      size={16}
                      className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-400'}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
