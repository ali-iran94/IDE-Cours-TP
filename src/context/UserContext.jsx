// ============================================================
// src/context/UserContext.jsx — JALON 2 : API Context (Bus de données)
// ============================================================
// PROBLÈME RÉSOLU : Sans Context, pour passer le pseudo de la page
// d'Accueil jusqu'à la page Résultats, on devrait traverser tous les
// composants intermédiaires via des props → c'est le "Props Drilling".
//
// SOLUTION : Le Context crée un canal global. Tout composant de l'arbre
// peut lire les données sans qu'elles soient passées manuellement.
//
// EFFET SUR L'INTERFACE :
//   - La Navbar affiche le pseudo et le meilleur score en temps réel
//   - ProtectedRoute peut vérifier si un pseudo existe
//   - La page Résultats peut lire le meilleur score sans prop

import { createContext, useContext, useState } from 'react'

// ── Étape 1 : Création du canal de communication ─────────────
// createContext() instancie un objet "contexte" vide.
// null est la valeur par défaut si aucun Provider n'est trouvé au-dessus.
// → Ce contexte seul ne fait rien : il faut le Provider pour l'activer.
export const UserContext = createContext(null)


// ── Étape 2 : Le Provider — fournisseur de données ───────────
// Ce composant enveloppe toute l'application dans App.jsx.
// Il "publie" les données (pseudo, meilleurScore) sur le canal UserContext.
// Tout composant enfant pourra les lire via useContext(UserContext).
export function UserProvider({ children }) {
  // État du pseudo : null par défaut = aucun joueur connecté
  // → Utilisé par ProtectedRoute pour autoriser/bloquer l'accès
  // → Affiché dans la Navbar une fois défini
  const [pseudo, setPseudo] = useState(null)

  // État du meilleur score : 0 par défaut
  // → Mis à jour après chaque partie via mettreAJourScore()
  // → Affiché dans la Navbar et sur la page Résultats
  const [meilleurScore, setMeilleurScore] = useState(0)


  // Fonction pour enregistrer le pseudo saisi sur la page d'Accueil.
  // Appelée quand l'utilisateur clique "Lancer le Quiz".
  // .trim() supprime les espaces en début/fin de saisie.
  const connecter = (nom) => {
    setPseudo(nom.trim())
    // → Après cet appel, pseudo passe de null à "NomDuJoueur"
    // → ProtectedRoute autorise alors l'accès à /quiz et /resultats
    // → La Navbar affiche immédiatement le pseudo
  }

  // Fonction pour mettre à jour le meilleur score.
  // Math.max garde le score le plus élevé entre l'ancien et le nouveau.
  // Exemple : meilleurScore=6, nouveau score=8 → meilleurScore devient 8
  //           meilleurScore=8, nouveau score=5 → meilleurScore reste 8
  const mettreAJourScore = (score) => {
    setMeilleurScore((prev) => Math.max(prev, score))
    // → Le score dans la Navbar se met à jour si un record est battu
  }

  // Fonction pour déconnecter le joueur.
  // Remet pseudo à null → ProtectedRoute bloquera à nouveau les routes.
  // Appelée via le bouton "Quitter" dans la Navbar.
  const deconnecter = () => {
    setPseudo(null)
    // → L'utilisateur est redirigé vers "/" par ProtectedRoute
    // → La Navbar masque le pseudo et le score
  }

  // Objet regroupant toutes les données et fonctions à partager.
  // C'est ce que tous les composants enfants recevront via useContext.
  const valeur = {
    pseudo,           // string | null  → le nom du joueur
    meilleurScore,    // number         → le record de la session
    connecter,        // fonction       → enregistre le pseudo
    mettreAJourScore, // fonction       → met à jour le record
    deconnecter,      // fonction       → remet pseudo à null
  }

  return (
    // value={valeur} : publie les données sur le canal UserContext.
    // {children} : rend tous les composants enfants (toute l'app).
    // → Sans ce Provider, useContext(UserContext) retournerait null.
    <UserContext.Provider value={valeur}>
      {children}
    </UserContext.Provider>
  )
}


// ── Étape 3 : Hook utilitaire useUser ────────────────────────
// Au lieu d'écrire useContext(UserContext) partout,
// on crée ce hook raccourci que tous les composants peuvent importer.
// Il vérifie aussi qu'on est bien à l'intérieur d'un <UserProvider>.
export function useUser() {
  const ctx = useContext(UserContext)

  // Sécurité : si useUser est appelé hors du Provider, on lève une erreur claire.
  if (!ctx) throw new Error("useUser doit être utilisé à l'intérieur de <UserProvider>")

  return ctx
  // → Retourne { pseudo, meilleurScore, connecter, mettreAJourScore, deconnecter }
}
