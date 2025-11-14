import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Game from './pages/Game';
import Verifier from './pages/Verifier';

export default function App(){
  return (
    <div className="app">
      <header className="header">
        <h1>Plinko Lab (MERN)</h1>
        <nav>
          <Link to="/">Game</Link> | <Link to="/verify">Verifier</Link>
        </nav>
      </header>

      <main style={{padding:20}}>
        <Routes>
          <Route path="/" element={<Game />} />
          <Route path="/verify" element={<Verifier />} />
        </Routes>
      </main>
    </div>
  );
}
