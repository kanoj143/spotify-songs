import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Library } from './components/Library';
import { MusicPlayer } from './components/MusicPlayer';

function App() {
  return (
    <ThemeProvider>
      <AudioPlayerProvider>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 flex flex-col">
          <div className="bg-red-500 text-white p-2 text-center text-xs">React is Running</div>
          <Header />
          <Library />
          <MusicPlayer />
        </div>
      </AudioPlayerProvider>
    </ThemeProvider>
  );
}

export default App;
