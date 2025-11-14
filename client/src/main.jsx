import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <footer style={{padding:12, textAlign:'center', fontSize:12}}>Plinko Lab — MERN demo</footer>
    </BrowserRouter>
  </React.StrictMode>
);
