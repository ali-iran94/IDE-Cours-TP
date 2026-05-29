// ============================================================
// src/pages/QuizEngine.jsx — JALONS 1, 4, 5 : Moteur du quiz
// ============================================================
// C'est le composant le plus complexe de l'application.
// Il orchestre :
//   - Jalon 1 : useFetch  → charge les questions depuis /questions.json
//   - Jalon 4 : useReducer → gère l'état complexe du quiz (index, score, statut)
//   - Jalon 5 : useRef    → chronomètre sans fuite mémoire
//   - Jalon 2 : useUser   → lit le pseudo, met à jour le meilleur score
//
// EFFET SUR L'INTERFACE :
//   Phase 'attente'   → écran de chargement (useFetch loading=true)
//   Phase 'en_cours'  → question + options + timer + score + barre de progression
//   Phase 'termine'   → redirection automatique vers /resultats

import { useEffect, useRef, useReducer, useState } from 'react'
import { useNavigate }                              from 'react-router-dom'
import { useUser }                                  from '../context/UserContext.jsx'
import { useFetch }                                 from '../hooks/useFetch.js'
import { quizReducer, INITIAL_STATE }               from '../hooks/quizReducer.js'
import Navbar                                       from '../layouts/Navbar.jsx'

// Durée totale du chronomètre en secondes (modifiable ici centralement).
const DUREE_SECONDES = 60


export default function QuizEngine() {

  // ── JALON 4 : useReducer ──────────────────────────────────
  // Remplace plusieurs useState indépendants par UN état unifié.
  // state    = { questionIndex, reponsesChoisies, statut, score }
  // dispatch = fonction pour envoyer des actions au reducer
  const [state, dispatch] = useReducer(quizReducer, INITIAL_STATE)
  // On destructure seulement ce qu'on utilise dans ce composant.
  const { questionIndex, statut, score } = state


  // ── JALON 1 : useFetch ────────────────────────────────────
  // Appel de notre Custom Hook pour charger questions.json.
  // La logique fetch est entièrement dans useFetch.js → ce composant
  // se concentre uniquement sur l'affichage.
  //
  // Pendant le chargement : loading=true, data=null
  // Après chargement     : loading=false, data=[...10 questions]
  // En cas d'erreur      : loading=false, error="message"
  const { data: questions, loading, error } = useFetch('/questions.json')
  //       ↑ On renomme "data" en "questions" pour plus de clarté


  // ── JALON 2 : Contexte global ─────────────────────────────
  // pseudo          → affiché dans la Navbar (géré par Navbar directement)
  // mettreAJourScore → appelé à la fin du quiz pour mettre à jour le record
  const { mettreAJourScore } = useUser()

  // navigate : pour rediriger vers /resultats quand le quiz est terminé
  const navigate = useNavigate()


  // ── JALON 5 : useRef pour le chronomètre ──────────────────
  // POURQUOI useRef et pas useState ?
  // → Si on stockait l'id du setInterval dans un useState, chaque mise à jour
  //   déclencherait un re-rendu inutile du composant.
  // → useRef stocke une valeur persistante SANS déclencher de re-rendu.
  // → intervalRef.current est accessible dans les callbacks et les cleanups.
  const intervalRef = useRef(null)
  // intervalRef.current = null au départ, puis = l'id retourné par setInterval

  // tempsRef : stocke la valeur courante du timer (décrémentée dans setInterval).
  // Aussi dans useRef pour les mêmes raisons : pas de re-rendu à chaque seconde.
  const tempsRef = useRef(DUREE_SECONDES)

  // timer : le SEUL état pour l'affichage du compte à rebours.
  // useState est nécessaire ici car on veut que l'écran se mette à jour chaque seconde.
  const [timer, setTimer] = useState(DUREE_SECONDES)


  // ── useEffect 1 : Démarrage automatique du quiz ───────────
  // Se déclenche quand "questions" change (passe de null au tableau chargé).
  // Si les questions sont disponibles ET que le quiz est en attente → on démarre.
  useEffect(() => {
    if (questions && statut === 'attente') {
      dispatch({ type: 'START_QUIZ' })
      // → Le reducer passe statut à 'en_cours'
      // → Déclenche le useEffect 2 (chronomètre)
      // → La première question s'affiche
    }
  }, [questions])
  // Dépendance [questions] : se relance quand useFetch finit de charger


  // ── useEffect 2 : Chronomètre (JALON 5) ──────────────────
  // Se déclenche quand "statut" change.
  // → Quand statut passe à 'en_cours' : démarre le compte à rebours
  // → Quand statut passe à 'termine'  : return early (pas de timer)
  useEffect(() => {
    // Si le quiz n'est pas en cours, on ne fait rien.
    if (statut !== 'en_cours') return

    // Nettoyage d'un éventuel intervalle précédent (sécurité).
    clearInterval(intervalRef.current)

    // Réinitialisation du timer pour une nouvelle partie.
    tempsRef.current = DUREE_SECONDES
    setTimer(DUREE_SECONDES) // → Affiche "60s" à l'écran

    // Création du compte à rebours.
    // setInterval exécute la fonction toutes les 1000ms (1 seconde).
    // L'id retourné est stocké dans intervalRef.current (pas dans un state !).
    intervalRef.current = setInterval(() => {
      tempsRef.current -= 1          // Décrémente la valeur interne (sans re-rendu)
      setTimer(tempsRef.current)     // Met à jour l'affichage (déclenche un re-rendu)
      // → Le compteur à l'écran diminue de 1 chaque seconde

      // JALON 5 : Si le temps atteint 0 → on termine le quiz.
      if (tempsRef.current <= 0) {
        clearInterval(intervalRef.current)
        // → Arrête le setInterval → évite la fuite mémoire
        // → Sans ce clearInterval, l'intervalle continuerait à tourner
        //   même après que le composant soit démonté (bug mémoire).

        dispatch({ type: 'FINISH_QUIZ' })
        // → Le reducer passe statut à 'termine'
        // → Déclenche le useEffect 3 (redirection)
      }
    }, 1000)

    // Cleanup function : appelée automatiquement par React quand :
    //   1. Le composant QuizEngine est démonté (naviguation vers une autre page)
    //   2. statut change (le useEffect se relance)
    // → Évite que le setInterval continue de tourner "dans le vide".
    return () => clearInterval(intervalRef.current)

  }, [statut]) // Dépendance : se relance à chaque changement de statut


  // ── useEffect 3 : Redirection vers /resultats ────────────
  // Se déclenche quand "statut" ou "score" change.
  // Quand statut passe à 'termine' → on sauvegarde le score et on redirige.
  useEffect(() => {
    if (statut === 'termine') {
      clearInterval(intervalRef.current)
      // Sécurité finale : s'assure que le timer est bien arrêté.

      mettreAJourScore(score)
      // JALON 2 : Met à jour le meilleur score dans le Context global.
      // → La Navbar affichera le nouveau record si score > meilleurScore précédent.

      navigate('/resultats', { state: { score, total: questions?.length || 10 } })
      // navigate avec state : transmet le score et le total à la page Résultats.
      // La page Résultats lira ces valeurs via useLocation().state.
      // questions?.length : opérateur ?. pour éviter une erreur si questions est null.
    }
  }, [statut])


  // ── Gestionnaire de réponse ───────────────────────────────
  // Appelé quand l'utilisateur clique sur une option de réponse.
  const handleReponse = (reponseChoisie) => {
    if (!questions) return // Sécurité : ne rien faire si les questions ne sont pas chargées

    const questionCourante = questions[questionIndex]
    // Récupère la question actuellement affichée via l'index du state.

    // JALON 4 : On dispatche l'action ANSWER_QUESTION au reducer.
    // Le reducer calcule si la réponse est correcte et met à jour l'état.
    dispatch({
      type: 'ANSWER_QUESTION',
      payload: {
        reponse:        reponseChoisie,               // Ce que l'utilisateur a cliqué
        bonneReponse:   questionCourante.bonne_reponse, // La vraie réponse (questions.json)
        totalQuestions: questions.length,              // Pour savoir si c'est la dernière
      },
    })
    // → Le reducer incrémente le score si correcte
    // → Le reducer passe à la question suivante (questionIndex + 1)
    // → Si c'était la dernière → statut passe à 'termine' → useEffect 3 redirige
  }


  // ── Couleur dynamique du timer ────────────────────────────
  // Verte si > 30s, jaune si entre 10 et 30s, rouge si < 10s.
  // → Alerte visuelle progressive sur l'urgence du temps restant.
  const timerColor = timer > 30 ? '#4ade80' : timer > 10 ? '#f7c948' : '#f87171'


  // ── Rendus conditionnels ──────────────────────────────────
  // Ces conditions sont évaluées AVANT le rendu principal.
  // Elles gèrent les états de chargement et d'erreur de useFetch.

  if (loading) return <Loader />
  // → useFetch n'a pas encore reçu les données → affiche "Chargement…"

  if (error) return <Erreur message={error} />
  // → useFetch a reçu une erreur → affiche le message

  if (!questions || questions.length === 0) return <Erreur message="Aucune question trouvée." />
  // → questions.json est vide ou mal formaté

  // À partir d'ici, questions est disponible et le quiz est en cours.
  const questionCourante = questions[questionIndex]
  // Sélectionne la question à afficher selon l'index du reducer.

  // Calcul de la progression en pourcentage pour la barre de progression.
  // Exemple : question 3/10 → (3/10)*100 = 30%
  const progression = ((questionIndex + 1) / questions.length) * 100


  // ── Rendu principal ───────────────────────────────────────
  return (
    <>
      <Navbar />
      <main style={styles.main}>
        <div style={styles.container}>

          {/* ── En-tête : Timer | Progression | Score ── */}
          <div style={styles.header}>

            {/* Timer : couleur change selon l'urgence (timerColor) */}
            <div style={styles.timerBox}>
              <span style={styles.timerLabel}>TEMPS</span>
              <span style={{ ...styles.timerValue, color: timerColor }}>
                {String(timer).padStart(2, '0')}s
                {/* padStart(2,'0') : affiche "05" au lieu de "5" pour les unités */}
              </span>
            </div>

            {/* Barre de progression : width dynamique calculée avec "progression" */}
            <div style={styles.progressWrap}>
              <div style={styles.progressBar}>
                <div style={{ ...styles.progressFill, width: `${progression}%` }} />
                {/* La largeur augmente à chaque bonne réponse → feedback visuel */}
              </div>
              <span style={styles.progressLabel}>
                {questionIndex + 1} / {questions.length}
                {/* Affiche "3 / 10" par exemple */}
              </span>
            </div>

            {/* Score courant : mis à jour par le reducer à chaque bonne réponse */}
            <div style={styles.scoreBox}>
              <span style={styles.timerLabel}>SCORE</span>
              <span style={{ ...styles.timerValue, color: '#a78bfa' }}>{score}</span>
            </div>

          </div>

          {/* ── Carte de la question ── */}
          <div style={styles.card}>

            {/* Badge de catégorie (Formule 1, NBA, etc.) → vient de questions.json */}
            <span style={styles.categorie}>{questionCourante.categorie}</span>

            {/* Texte de la question → vient du champ "libelle" de questions.json */}
            <h2 style={styles.question}>{questionCourante.libelle}</h2>

            {/* ── Options de réponse ── */}
            {/*
              .map() sur le tableau options[] de la question courante.
              Génère un bouton pour chaque option.
              String.fromCharCode(65 + i) → A, B, C, D (65 = code ASCII de 'A')
            */}
            <div style={styles.options}>
              {questionCourante.options.map((opt, i) => (
                <button
                  key={i}
                  style={styles.optBtn}
                  onClick={() => handleReponse(opt)}
                  // → Clique → handleReponse(opt) → dispatch ANSWER_QUESTION → reducer
                >
                  <span style={styles.optLetter}>
                    {String.fromCharCode(65 + i)}
                    {/* i=0 → 'A', i=1 → 'B', i=2 → 'C', i=3 → 'D' */}
                  </span>
                  {opt} {/* Texte de l'option (ex: "Lewis Hamilton") */}
                </button>
              ))}
            </div>

          </div>

          {/* Bouton d'abandon : dispatch FINISH_QUIZ → redirection immédiate */}
          <button
            style={styles.abandonBtn}
            onClick={() => dispatch({ type: 'FINISH_QUIZ' })}
          >
            Terminer le quiz
          </button>

        </div>
      </main>
    </>
  )
}


// ── Composants d'état de chargement ──────────────────────────
// Séparés du composant principal pour garder le JSX lisible.

function Loader() {
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'80vh' }}>
      <p style={{ fontFamily:"'Space Mono', monospace", color:'#a78bfa', fontSize:'0.9rem' }}>
        Chargement des questions…
        {/* Affiché pendant que useFetch attend la réponse du serveur */}
      </p>
    </div>
  )
}

function Erreur({ message }) {
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'80vh' }}>
      <p style={{ fontFamily:"'Space Mono', monospace", color:'#f87171', fontSize:'0.85rem' }}>
        ⚠️ {message}
        {/* Affiché si useFetch retourne une erreur (réseau, JSON invalide…) */}
      </p>
    </div>
  )
}


// ── Styles ────────────────────────────────────────────────────
const styles = {
  main: { background: '#0a0a0f', minHeight: '100vh', padding: '2rem 1rem' },
  container: { maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' },
  timerBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' },
  timerLabel: { fontFamily: "'Space Mono', monospace", fontSize: '0.55rem', color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase' },
  timerValue: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '1.6rem', lineHeight: 1 },
  progressWrap: { flex: 1, display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' },
  progressBar: { width: '100%', height: '6px', background: '#1e1e35', borderRadius: '999px', overflow: 'hidden' },
  progressFill: { height: '100%', background: '#7c3aed', borderRadius: '999px', transition: 'width 0.3s ease' },
  progressLabel: { fontFamily: "'Space Mono', monospace", fontSize: '0.65rem', color: '#555' },
  scoreBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' },
  card: { background: '#111120', border: '1px solid #2a2a4a', borderRadius: '12px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  categorie: { fontFamily: "'Space Mono', monospace", fontSize: '0.65rem', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.1em', border: '1px solid #2a2a5a', borderRadius: '999px', padding: '3px 12px', alignSelf: 'flex-start' },
  question: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '1.15rem', color: '#f0f0f0', lineHeight: 1.5 },
  options: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  optBtn: { display: 'flex', alignItems: 'center', gap: '1rem', background: '#0a0a0f', border: '1px solid #2a2a4a', borderRadius: '8px', padding: '0.85rem 1rem', color: '#ddd', fontFamily: "'Space Mono', monospace", fontSize: '0.8rem', cursor: 'pointer', textAlign: 'left' },
  optLetter: { width: '26px', height: '26px', borderRadius: '50%', background: '#1e1e35', color: '#a78bfa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.7rem', flexShrink: 0 },
  abandonBtn: { background: 'transparent', border: '1px solid #333', color: '#555', borderRadius: '8px', padding: '0.65rem', fontFamily: "'Space Mono', monospace", fontSize: '0.7rem', cursor: 'pointer', width: '100%' },
}
