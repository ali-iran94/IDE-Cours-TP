// ============================================================
// src/components/ProtectedRoute.jsx — JALON 3 : Garde de route
// ============================================================
// PROBLÈME RÉSOLU : Un utilisateur pourrait taper /quiz ou /resultats
// directement dans la barre d'adresse sans avoir saisi son pseudo.
// Il faut l'en empêcher côté Front-End.
//
// SOLUTION : Ce composant "enveloppe" les pages protégées.
// Avant de rendre la page, il vérifie si un pseudo existe dans le contexte.
//
// EFFET SUR L'INTERFACE :
//   - Pseudo absent → l'utilisateur est renvoyé sur "/" automatiquement
//     (il voit la page d'accueil, jamais la page demandée)
//   - Pseudo présent → la page demandée s'affiche normalement
//
// UTILISATION dans App.jsx :
//   <Route path="/quiz" element={
//     <ProtectedRoute>   ← Garde en place
//       <QuizEngine />   ← Page rendue seulement si pseudo défini
//     </ProtectedRoute>
//   } />

import { Navigate } from 'react-router-dom'
// Navigate : composant React Router qui effectue une redirection immédiate.
// Quand React le rend, il change l'URL sans recharger la page.

import { useUser } from '../context/UserContext.jsx'
// useUser : notre hook personnalisé qui lit le UserContext.
// → Donne accès à { pseudo } sans avoir à écrire useContext(UserContext).


export default function ProtectedRoute({ children }) {
  // children : c'est le composant de page passé entre les balises <ProtectedRoute>.
  // Exemple : si App.jsx écrit <ProtectedRoute><QuizEngine /></ProtectedRoute>
  //           alors children = <QuizEngine />

  // Lecture du pseudo depuis le contexte global (Jalon 2).
  // Si l'utilisateur n'a pas encore saisi de pseudo → pseudo = null.
  // Si l'utilisateur a saisi son pseudo → pseudo = "NomDuJoueur".
  const { pseudo } = useUser()


  // ── Vérification de sécurité ──────────────────────────────
  if (!pseudo) {
    // pseudo est null ou chaîne vide → accès REFUSÉ.

    // <Navigate to="/" replace /> :
    //   - Redirige immédiatement vers la page d'accueil "/"
    //   - "replace" : remplace l'entrée dans l'historique du navigateur
    //     (le bouton "Retour" ne ramènera pas vers /quiz ou /resultats)
    //   - Rien d'autre n'est rendu : children n'est JAMAIS affiché
    return <Navigate to="/" replace />
  }


  // ── Accès autorisé ────────────────────────────────────────
  // pseudo est défini → on rend simplement les enfants (la page demandée).
  // React affiche normalement <QuizEngine /> ou <Resultats />.
  return children
}
