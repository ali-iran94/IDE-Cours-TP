// ============================================================
// src/App.jsx — Racine de l'application
// ============================================================
// Ce fichier fait deux choses essentielles :
//   1. (Jalon 2) Enveloppe toute l'app avec <UserProvider>
//      → Active le Context global (pseudo, meilleurScore)
//   2. (Jalon 3) Déclare toutes les routes avec <BrowserRouter>
//      → Définit quelle page s'affiche pour chaque URL
//
// EFFET SUR L'INTERFACE :
//   "/"          → Page d'accueil (saisie du pseudo)
//   "/quiz"      → Moteur du quiz (bloqué si pas de pseudo)
//   "/resultats" → Page de résultats (bloquée si pas de pseudo)

import { BrowserRouter, Routes, Route } from 'react-router-dom'
// BrowserRouter : active la navigation SPA (pas de rechargement de page).
//                 Utilise l'API History du navigateur pour changer l'URL.
// Routes        : conteneur qui évalue les routes et rend la première qui correspond.
// Route         : associe un chemin URL à un composant React.

import { UserProvider } from './context/UserContext.jsx'
// UserProvider : le fournisseur du contexte global (Jalon 2).
// Doit envelopper toute l'app pour que tous les composants aient accès au contexte.

import ProtectedRoute from './components/ProtectedRoute.jsx'
// ProtectedRoute : le composant garde (Jalon 3).
// Bloque le rendu d'une page et redirige vers "/" si pseudo est absent.

import Accueil    from './pages/Accueil.jsx'
import QuizEngine from './pages/QuizEngine.jsx'
import Resultats  from './pages/Resultats.jsx'


export default function App() {
  return (
    /*
      JALON 2 : <UserProvider> enveloppe TOUT.
      → pseudo et meilleurScore sont accessibles dans chaque composant
        de l'application via useUser(), sans passer par des props.
      → Sans ce Provider, useUser() lancerait une erreur.
    */
    <UserProvider>

      {/*
        <BrowserRouter> active le système de routing côté client.
        → Sans lui, <Routes> et <Route> ne fonctionneraient pas.
        → Il doit envelopper tous les composants qui utilisent React Router
          (Link, useNavigate, useParams, Navigate…).
      */}
      <BrowserRouter>
        <Routes>

          {/* ── Route publique : accessible sans pseudo ── */}
          <Route
            path="/"             // URL exacte "/"
            element={<Accueil />} // → Affiche la page de saisie du pseudo
          />

          {/* ── Route protégée : /quiz ── */}
          {/*
            JALON 3 : <ProtectedRoute> enveloppe <QuizEngine />.
            → Si pseudo = null  : ProtectedRoute retourne <Navigate to="/" />
                                   → L'utilisateur est renvoyé vers l'accueil
            → Si pseudo défini  : ProtectedRoute retourne children = <QuizEngine />
                                   → Le quiz s'affiche normalement
          */}
          <Route
            path="/quiz"
            element={
              <ProtectedRoute>
                <QuizEngine />
              </ProtectedRoute>
            }
          />

          {/* ── Route protégée : /resultats ── */}
          {/*
            Même logique que /quiz.
            → Empêche d'accéder aux résultats sans avoir joué.
          */}
          <Route
            path="/resultats"
            element={
              <ProtectedRoute>
                <Resultats />
              </ProtectedRoute>
            }
          />

        </Routes>
      </BrowserRouter>

    </UserProvider>
  )
}
