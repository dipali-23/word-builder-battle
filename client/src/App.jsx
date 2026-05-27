import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedWrapper from './routes/ProtectedWrapper';
import Navbar from './components/Navbar';
import { useSocket } from './hooks/useSocket';

// Pages
import Home from './pages/Home';
import Lobby from './pages/Lobby';
import Game from './pages/Game';
import Result from './pages/Result';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import MatchHistory from './pages/MatchHistory';

function AppContent() {
  const {
    roomState,
    errorMsg,
    setErrorMsg,
    createRoom,
    joinRoom,
    startGame,
    submitWord,
    playAgain,
    leaveRoom
  } = useSocket();

  return (
    <div className="min-h-screen bg-mesh-gradient flex flex-col justify-between">
      
      {/* Header Navigation */}
      <Navbar roomState={roomState} leaveRoom={leaveRoom} />

      {/* Main Content Area */}
      <main className="flex-grow flex items-center justify-center max-w-6xl mx-auto w-full py-8 px-4">
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Game/Room Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedWrapper>
                <Home 
                  roomState={roomState}
                  createRoom={createRoom}
                  joinRoom={joinRoom}
                  errorMsg={errorMsg}
                  setErrorMsg={setErrorMsg}
                />
              </ProtectedWrapper>
            } 
          />
          <Route 
            path="/lobby/:code" 
            element={
              <ProtectedWrapper>
                <Lobby 
                  roomState={roomState}
                  leaveRoom={leaveRoom}
                  startGame={startGame}
                  errorMsg={errorMsg}
                  setErrorMsg={setErrorMsg}
                />
              </ProtectedWrapper>
            } 
          />
          <Route 
            path="/game/:code" 
            element={
              <ProtectedWrapper>
                <Game 
                  roomState={roomState}
                  submitWord={submitWord}
                  errorMsg={errorMsg}
                  setErrorMsg={setErrorMsg}
                />
              </ProtectedWrapper>
            } 
          />
          <Route 
            path="/result/:code" 
            element={
              <ProtectedWrapper>
                <Result 
                  roomState={roomState}
                  leaveRoom={leaveRoom}
                  playAgain={playAgain}
                  errorMsg={errorMsg}
                  setErrorMsg={setErrorMsg}
                />
              </ProtectedWrapper>
            } 
          />

          {/* Protected Statistics Routes */}
          <Route 
            path="/profile" 
            element={
              <ProtectedWrapper>
                <Profile />
              </ProtectedWrapper>
            } 
          />
          <Route 
            path="/leaderboard" 
            element={
              <ProtectedWrapper>
                <Leaderboard />
              </ProtectedWrapper>
            } 
          />
          <Route 
            path="/matches" 
            element={
              <ProtectedWrapper>
                <MatchHistory />
              </ProtectedWrapper>
            } 
          />

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full text-center text-xs text-slate-500 border-t border-slate-900/60 py-4 px-4">
        <p>© {new Date().getFullYear()} Word Builder Battle — Phase 2 Persistent Edition.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
