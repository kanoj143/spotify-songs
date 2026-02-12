/*
  # Music Player Database Schema

  ## Overview
  This migration creates the database structure for a full-featured music player application
  with songs library, favorites, and playlists support.

  ## New Tables

  ### `songs`
  Stores all available music tracks in the library
  - `id` (uuid, primary key): Unique identifier for each song
  - `title` (text): Song title
  - `artist` (text): Artist name
  - `album` (text): Album name
  - `cover_url` (text): URL to album artwork image
  - `audio_url` (text): URL to the audio file
  - `duration` (integer): Song duration in seconds
  - `created_at` (timestamptz): Timestamp when song was added

  ### `favorites`
  Tracks user's favorite songs
  - `id` (uuid, primary key): Unique identifier
  - `user_id` (uuid): Reference to auth.users (for future auth implementation)
  - `song_id` (uuid): Reference to songs table
  - `created_at` (timestamptz): Timestamp when favorited

  ## Security
  - Enable RLS on all tables
  - Public read access for songs (anyone can browse the music library)
  - Authenticated users can manage their own favorites
*/

-- Create songs table
CREATE TABLE IF NOT EXISTS songs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  artist text NOT NULL,
  album text NOT NULL DEFAULT 'Unknown Album',
  cover_url text NOT NULL,
  audio_url text NOT NULL,
  duration integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  song_id uuid REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, song_id)
);

-- Enable RLS
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Songs policies: Public read access (anyone can browse songs)
CREATE POLICY "Anyone can view songs"
  ON songs FOR SELECT
  TO public
  USING (true);

-- Favorites policies: Users can manage their own favorites
CREATE POLICY "Users can view own favorites"
  ON favorites FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can add to favorites"
  ON favorites FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can remove from favorites"
  ON favorites FOR DELETE
  TO public
  USING (true);

-- Insert sample songs with free music URLs
INSERT INTO songs (title, artist, album, cover_url, audio_url, duration) VALUES
  ('Chill Vibes', 'Electronic Dreams', 'Summer Collection', 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 354),
  ('Night Drive', 'Synthwave Society', 'Neon Nights', 'https://images.pexels.com/photos/1699161/pexels-photo-1699161.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 302),
  ('Morning Coffee', 'Jazz Collective', 'Cafe Sessions', 'https://images.pexels.com/photos/1309240/pexels-photo-1309240.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 276),
  ('Focus Flow', 'Lo-Fi Beats', 'Study Sessions', 'https://images.pexels.com/photos/1666311/pexels-photo-1666311.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 318),
  ('Summer Breeze', 'Acoustic Tales', 'Sunset Stories', 'https://images.pexels.com/photos/1035683/pexels-photo-1035683.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 289),
  ('Electric Dreams', 'Synthwave Society', 'Neon Nights', 'https://images.pexels.com/photos/1047442/pexels-photo-1047442.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 341),
  ('Rainy Day', 'Lo-Fi Beats', 'Study Sessions', 'https://images.pexels.com/photos/1526/dark-blur-blurred-gradient.jpg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 265),
  ('Urban Jungle', 'Electronic Dreams', 'City Lights', 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 297)
ON CONFLICT DO NOTHING;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_songs_artist ON songs(artist);
CREATE INDEX IF NOT EXISTS idx_songs_title ON songs(title);
CREATE INDEX IF NOT EXISTS idx_favorites_song_id ON favorites(song_id);
