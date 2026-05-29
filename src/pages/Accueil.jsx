// ============================================================
// src/pages/Accueil.jsx — Page "/" : Login / Saisie du pseudo
// ============================================================
// C'est la seule page accessible sans pseudo.
// Son rôle : recueillir le pseudonyme du joueur et l'enregistrer
// dans le Context global (Jalon 2), puis naviguer vers /quiz.
//
// EFFET SUR L'INTERFACE :
//   - Affiche le formulaire de saisie du pseudo
//   - Valide que le champ n'est pas vide
//   - Au clic "Lancer le Quiz" → pseudo enregistré dans le Context
//     → navigate('/quiz') → ProtectedRoute autorise maintenant l'accès

import { useState }      from 'react'
import { useNavigate }   from 'react-router-dom'
// useNavigate : hook React Router pour naviguer par programme (sans clic sur un lien).
// → navigate('/quiz') change l'URL et affiche QuizEngine.

import { useUser }       from '../context/UserContext.jsx'
// useUser : accès au contexte pour appeler connecter() (Jalon 2).

import Navbar from '../layouts/Navbar.jsx'


export default function Accueil() {
  // État local pour la valeur saisie dans le champ texte.
  // Champ contrôlé : React pilote la valeur via value={input}.
  const [input, setInput] = useState('')

  // État local pour afficher un message d'erreur si le champ est vide.
  const [erreur, setErreur] = useState('')

  // connecter : fonction du contexte qui enregistre le pseudo globalement.
  // → Après appel, pseudo passe de null à la valeur saisie dans toute l'app.
  const { connecter } = useUser()

  // navigate : fonction qui change l'URL et affiche le composant correspondant.
  const navigate = useNavigate()


  const handleStart = () => {
    // Validation : on refuse un pseudo vide ou composé d'espaces.
    if (!input.trim()) {
      setErreur('Veuillez saisir un pseudonyme pour continuer.')
      // → Le message d'erreur s'affiche sous le champ de saisie
      return // On arrête ici, rien n'est enregistré
    }

    // JALON 2 : Enregistrement du pseudo dans le Context global.
    // → pseudo passe de null à la valeur saisie
    // → La Navbar affiche maintenant le pseudo
    // → ProtectedRoute autorise maintenant l'accès à /quiz et /resultats
    connecter(input)

    // Navigation vers la page du quiz.
    // → ProtectedRoute voit que pseudo est défini → QuizEngine s'affiche
    navigate('/quiz')
  }

  return (
    <>
      {/* Navbar : affiche seulement le logo (pseudo est encore null ici) */}
      <Navbar />

      <main style={styles.main}>
        <div style={styles.card}>

          {/* Badge "QUIZ EXPERT" : purement décoratif */}
          <div style={styles.badge}>QUIZ EXPERT</div>

          {/* Titre principal avec la couleur violette sur "Poly" */}
          <h1 style={styles.title}>
            <span style={styles.accent}>Poly</span>Quiz
          </h1>

          {/* Sous-titre listant les thèmes du quiz */}
          <p style={styles.subtitle}>F1 · MotoGP · NBA · Manga & Anime</p>

          {/* Badges des catégories — générés dynamiquement avec .map() */}
          <div style={styles.tags}>
            {['🏎️ Formule 1', '🏍️ MotoGP', '🏀 NBA', '🎌 Manga'].map((t) => (
              <span key={t} style={styles.tag}>{t}</span>
              // key={t} : identifiant unique requis par React pour chaque élément de liste
            ))}
          </div>

          <div style={styles.divider} />

          {/* Label du champ */}
          <label style={styles.label}>Votre pseudonyme</label>

          {/*
            Champ contrôlé :
            - value={input}           : React contrôle ce qui est affiché
            - onChange={...}          : met à jour input à chaque frappe
            - onKeyDown (Enter)       : permet de valider avec la touche Entrée
            → C'est le même pattern "Composant Contrôlé" que dans TaskForm (TD1)
          */}
          <input
            style={styles.input}
            type="text"
            placeholder="Ex : SpeedMaster99"
            value={input}
            onChange={(e) => {
              setInput(e.target.value) // Met à jour l'état à chaque frappe
              setErreur('')            // Efface le message d'erreur dès qu'on retape
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleStart()}
            // → Appuyer sur Entrée = cliquer sur le bouton
            maxLength={20} // Limite la longueur du pseudo à 20 caractères
          />

          {/*
            Message d'erreur : affiché uniquement si erreur est non vide.
            → Disparaît dès que l'utilisateur retape dans le champ.
          */}
          {erreur && <p style={styles.erreur}>{erreur}</p>}

          {/*
            Bouton principal : déclenche handleStart().
            → Enregistre le pseudo dans le Context + navigue vers /quiz.
          */}
          <button style={styles.btn} onClick={handleStart}>
            Lancer le Quiz →
          </button>

          {/* Informations sur le quiz (décoratif) */}
          <p style={styles.hint}>10 questions · 60 secondes · Niveau Expert</p>

        </div>
      </main>
    </>
  )
}

const styles = {
  main: {
    background: '#0a0a0f',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',      // Centre verticalement
    justifyContent: 'center',  // Centre horizontalement
    padding: '2rem 1rem',
  },
  card: {
    background: '#111120',
    border: '1px solid #2a2a4a',
    borderRadius: '16px',
    padding: '2.5rem 2rem',
    maxWidth: '480px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    alignItems: 'center',
    textAlign: 'center',
  },
  badge: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.6rem',
    letterSpacing: '0.15em',
    color: '#a78bfa',
    border: '1px solid #a78bfa',
    borderRadius: '999px',
    padding: '3px 14px',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '3rem',
    color: '#fff',
    letterSpacing: '-0.04em',
    lineHeight: 1,
  },
  accent: { color: '#a78bfa' },
  subtitle: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.72rem',
    color: '#555',
    letterSpacing: '0.06em',
  },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' },
  tag: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.65rem',
    background: '#1e1e35',
    color: '#a78bfa',
    padding: '4px 12px',
    borderRadius: '999px',
    border: '1px solid #2a2a5a',
  },
  divider: { height: '1px', background: '#1e1e35', width: '100%' },
  label: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.65rem',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    alignSelf: 'flex-start', // Aligne à gauche malgré le centrage du parent
  },
  input: {
    width: '100%',
    background: '#0a0a0f',
    border: '1px solid #2a2a4a',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#f0f0f0',
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.85rem',
    outline: 'none',
  },
  erreur: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.7rem',
    color: '#f87171',          // Rouge pour signaler l'erreur
    alignSelf: 'flex-start',
  },
  btn: {
    width: '100%',
    background: '#7c3aed',     // Violet principal de l'app
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.85rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '0.25rem',
  },
  hint: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.65rem',
    color: '#444',
  },
}
