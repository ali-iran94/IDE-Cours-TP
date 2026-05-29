// ============================================================
// src/layouts/Navbar.jsx — Barre de navigation globale
// ============================================================
// Placé dans /layouts car c'est une structure d'interface globale
// présente sur toutes les pages (Accueil, Quiz, Résultats).
//
// EFFET SUR L'INTERFACE :
//   - Affiche le logo "PolyQuiz" cliquable (retour accueil)
//   - Si un joueur est connecté : affiche son pseudo + meilleur score
//   - Bouton "Quitter" pour se déconnecter (remet pseudo à null)

import { Link } from 'react-router-dom'
// Link : composant React Router pour la navigation interne SPA.
// Interdit d'utiliser <a href> → rechargerait la page entière.

import { useUser } from '../context/UserContext.jsx'
// useUser : accède au contexte global (pseudo, meilleurScore, deconnecter)
// sans Props Drilling → Jalon 2.


export default function Navbar() {
  // Lecture des données du contexte global.
  // pseudo       → affiché dans la barre si l'utilisateur est connecté
  // meilleurScore → affiché comme record de la session
  // deconnecter  → appelée quand l'utilisateur clique "Quitter"
  const { pseudo, meilleurScore, deconnecter } = useUser()

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>

        {/*
          Logo cliquable → retour vers "/".
          <Link to="/"> : navigation SPA sans rechargement.
          → Toujours visible, même en cours de quiz.
        */}
        <Link to="/" style={styles.logo}>
          <span style={styles.accent}>Poly</span>Quiz
          {/* "Poly" en violet, "Quiz" en blanc → identité visuelle de l'app */}
        </Link>

        {/*
          Section droite : visible UNIQUEMENT si un pseudo est défini.
          → Avant la connexion : la Navbar affiche seulement le logo.
          → Après saisie du pseudo : pseudo + score + bouton Quitter apparaissent.
        */}
        {pseudo && (
          <div style={styles.right}>
            {/* Pseudo du joueur — mis à jour en temps réel via le contexte */}
            <span style={styles.info}>
              👤 <strong>{pseudo}</strong>
            </span>

            {/* Meilleur score de la session — mis à jour après chaque partie */}
            <span style={styles.info}>
              🏆 Meilleur : <strong style={{ color: '#f7c948' }}>{meilleurScore}</strong>
            </span>

            {/*
              Bouton Quitter → appelle deconnecter() du contexte.
              → Remet pseudo à null → ProtectedRoute bloquera les routes protégées.
              → L'utilisateur sera automatiquement renvoyé vers "/" s'il est sur /quiz.
            */}
            <button onClick={deconnecter} style={styles.btn}>
              Quitter
            </button>
          </div>
        )}

      </div>
    </nav>
  )
}

// ── Styles inline ─────────────────────────────────────────────
// On utilise des objets JS pour les styles (pas de fichier CSS séparé).
// Chaque propriété CSS est en camelCase : background-color → backgroundColor.
const styles = {
  nav: {
    background: '#0f0f1a',        // Fond très sombre (légèrement bleuté)
    borderBottom: '2px solid #7c3aed', // Liseré violet en bas → signature visuelle
    padding: '0 2rem',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    position: 'sticky',           // La Navbar reste visible quand on scrolle
    top: 0,
    zIndex: 100,                  // Passe au-dessus de tout le contenu
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between', // Logo à gauche, infos à droite
    width: '100%',
  },
  logo: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#fff',
    textDecoration: 'none',       // Supprime le soulignement du lien
    letterSpacing: '-0.02em',
  },
  accent: { color: '#a78bfa' },   // Violet pour "Poly"
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  info: {
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.72rem',
    color: '#aaa',
  },
  btn: {
    background: 'transparent',
    border: '1px solid #444',
    color: '#aaa',
    borderRadius: '6px',
    padding: '4px 12px',
    fontFamily: "'Space Mono', monospace",
    fontSize: '0.7rem',
    cursor: 'pointer',
  },
}
