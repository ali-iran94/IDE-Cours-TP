// ============================================================
// src/hooks/quizReducer.js — JALON 4 : Machine à état (useReducer)
// ============================================================
// PROBLÈME RÉSOLU : Le quiz a 4 données liées entre elles
// (index, réponses, statut, score). Avec useState séparé pour chacune,
// les mises à jour seraient désynchronisées et le code difficile à lire.
//
// SOLUTION : useReducer regroupe tout en UN état + UNE fonction de mise à jour.
// On envoie des "actions" nommées → le reducer décide quoi changer.
//
// ANALOGIE : C'est comme un distributeur automatique.
//   Tu appuies sur un bouton (action) → la machine (reducer) fait exactement
//   ce qui est prévu pour ce bouton → tu reçois le résultat (nouvel état).
//
// EFFET SUR L'INTERFACE :
//   START_QUIZ      → réinitialise tout et affiche la première question
//   ANSWER_QUESTION → incrémente le score si correct, passe à la question suivante
//   FINISH_QUIZ     → déclenche la navigation vers /resultats


// ── État initial ──────────────────────────────────────────────
// C'est la valeur de départ du state quand le composant monte.
// Exporté pour être réutilisé dans QuizEngine.jsx avec useReducer.
export const INITIAL_STATE = {
  questionIndex:     0,         // Index de la question affichée (0 = première question)
  reponsesChoisies:  [],        // Tableau des réponses sélectionnées par l'utilisateur
  statut:            'attente', // 'attente' | 'en_cours' | 'termine'
                                // → Contrôle ce que QuizEngine affiche
  score:             0,         // Nombre de bonnes réponses (affiché en temps réel)
}


// ── La fonction reducer ───────────────────────────────────────
// Reçoit l'état ACTUEL et une ACTION, retourne le NOUVEL état.
// RÈGLE FONDAMENTALE : ne jamais modifier state directement.
//                      Toujours retourner un nouvel objet via { ...state, ... }.
//
// @param {object} state   - L'état courant du quiz
// @param {object} action  - { type: string, payload?: any }
// @returns {object}       - Le nouvel état
export function quizReducer(state, action) {

  switch (action.type) {

    // ── Action 1 : START_QUIZ ──────────────────────────────
    // Déclenchée quand les questions sont chargées (useEffect dans QuizEngine).
    // Réinitialise intégralement le quiz et passe le statut à 'en_cours'.
    // EFFET : le chronomètre démarre, la première question s'affiche.
    case 'START_QUIZ':
      return {
        ...INITIAL_STATE,      // Repart de zéro (score=0, index=0, réponses=[])
        statut: 'en_cours',    // → QuizEngine affiche les questions + le timer
      }


    // ── Action 2 : ANSWER_QUESTION ────────────────────────
    // Déclenchée quand l'utilisateur clique sur une option de réponse.
    // payload contient :
    //   - reponse        : la chaîne cliquée par l'utilisateur
    //   - bonneReponse   : la vraie réponse (depuis questions.json)
    //   - totalQuestions : nombre total de questions (pour savoir si c'est la dernière)
    case 'ANSWER_QUESTION': {
      const { reponse, bonneReponse, totalQuestions } = action.payload

      // Calcul automatique : compare la réponse choisie à la bonne réponse
      // → true si identiques, false sinon
      const estCorrecte = reponse === bonneReponse

      // Si correcte → score + 1, sinon score inchangé
      // → Le compteur de score en haut de l'interface se met à jour
      const nouveauScore = estCorrecte ? state.score + 1 : state.score

      // Calcul de l'index de la question suivante
      const nouvelIndex = state.questionIndex + 1

      // Vérifie si c'était la dernière question
      // Exemple : 10 questions, index 9 → 9+1=10 >= 10 → c'est la dernière
      const estDerniere = nouvelIndex >= totalQuestions

      return {
        ...state,  // Conserve les autres propriétés (spread pour l'immuabilité)

        score: nouveauScore,
        // → Le score affiché en haut passe de ex. 3 à 4 si bonne réponse

        reponsesChoisies: [...state.reponsesChoisies, reponse],
        // → Ajoute la réponse choisie au tableau (pour la page Résultats)
        // → Spread Operator : crée un nouveau tableau (immuabilité respectée)

        questionIndex: estDerniere ? state.questionIndex : nouvelIndex,
        // → Si dernière question : on garde l'index (le statut va passer à 'termine')
        // → Sinon : on passe à la question suivante → nouvelle question affichée

        statut: estDerniere ? 'termine' : 'en_cours',
        // → Si dernière question : 'termine' → déclenche la navigation vers /resultats
        // → Sinon : 'en_cours' → le quiz continue normalement
      }
    }


    // ── Action 3 : FINISH_QUIZ ────────────────────────────
    // Déclenchée dans deux cas :
    //   1. Le chronomètre atteint 0 (useRef + setInterval dans QuizEngine)
    //   2. L'utilisateur clique "Terminer le quiz" manuellement
    // EFFET : statut passe à 'termine' → QuizEngine détecte le changement
    //         via useEffect et navigue vers /resultats.
    case 'FINISH_QUIZ':
      return {
        ...state,          // Conserve le score actuel (ne remet pas à zéro)
        statut: 'termine', // → Déclenche la redirection dans le useEffect de QuizEngine
      }


    // Cas par défaut : action inconnue → retourne l'état inchangé.
    // Bonne pratique pour éviter les bugs silencieux.
    default:
      return state
  }
}
