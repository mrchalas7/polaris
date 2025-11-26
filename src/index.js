import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/global.css'; // Importa los estilos globales aquí
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);