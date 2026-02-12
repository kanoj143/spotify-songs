export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover_url: string;
  audio_url: string;
  duration: number;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string | null;
  song_id: string;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      songs: {
        Row: Song;
        Insert: Omit<Song, 'id' | 'created_at'>;
        Update: Partial<Omit<Song, 'id' | 'created_at'>>;
      };
      favorites: {
        Row: Favorite;
        Insert: Omit<Favorite, 'id' | 'created_at'>;
        Update: Partial<Omit<Favorite, 'id' | 'created_at'>>;
      };
    };
  };
}
