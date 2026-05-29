// ============================================================
// src/main.jsx — Point d'entrée de l'application React
// ============================================================
// Ce fichier est le tout premier exécuté par Vite.
// Son seul rôle : injecter le composant racine <App /> dans le DOM.

import { StrictMode } from 'react'
// StrictMode : mode développement qui détecte les erreurs potentielles
// (hooks mal utilisés, effets de bord non nettoyés…).
// Il n'a aucun impact en production (npm run build).

import { createRoot } from 'react-dom/client'
// createRoot : API moderne React 18 pour monter l'application.
// Elle remplace l'ancien ReactDOM.render().

import App from './App.jsx'
// On importe le composant racine App qui contient toutes les routes.

// On cible la div#root définie dans index.html,
// puis on y monte l'application entière.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/*
      <App /> est le composant racine.
      Tout ce que l'utilisateur verra vient de là.
      StrictMode enveloppe App pour activer les vérifications de dev.
    */}
    <App />
  </StrictMode>,
)
