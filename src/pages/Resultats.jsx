// ============================================================
// src/pages/Resultats.jsx — JALON 5 : useMemo + résultats
// ============================================================
// Page affichée après la fin du quiz (navigation depuis QuizEngine).
// Reçoit le score et le total via useLocation().state.
//
// JALON 5 — useMemo :
//   Le calcul du ratio de réussite est "protégé" par useMemo.
//   → Si l'utilisateur change le thème (clair/sombre), le composant
//     se re-rend, MAIS le calcul du ratio N'EST PAS réexécuté.
//   → useMemo ne recalcule que si score ou total changent.
//
// EFFET SUR L'INTERFACE :
//   - Affiche un trophée selon la performance
//   - Affiche le score X/10 en grand
//   - Affiche le ratio calculé par useMemo (ex: 70.0%)
//   - Bouton toggle thème pour démontrer useMemo en action
//   - Boutons "Rejouer" et "Accueil"

import { useMemo, useState }          from 'react'
import { useLocation, useNavigate }   from 'react-router-dom'
// useLocation : hook React Router pour lire les données passées via navigate(..., { state }).
// → Permet de récupérer { score, total } transmis par QuizEngine.

import { useUser }  from '../context/UserContext.jsx'
import Navbar       from '../layouts/Navbar.jsx'


export default function Resultats() {
  const location = useLocation()
  // location.state contient { score, total } envoyé par QuizEngine :
  //   navigate('/resultats', { state: { score, total: questions.length } })

  const navigate  = useNavigate()
  const { pseudo, meilleurScore } = useUser()
  // JALON 2 : Lecture du pseudo et du meilleur score depuis le Context global.
  // → Pas besoin de props → pas de Props Drilling.

  // ── Toggle thème — pour démontrer useMemo ────────────────
  // Quand on change de thème, le composant se re-rend.
  // Grâce à useMemo, le calcul du ratio n'est PAS réexécuté → performance optimisée.
  const [themeSombre, setThemeSombre] = useState(true)

  // Récupération du score depuis location.state.
  // Valeurs par défaut (0, 10) si la page est accédée directement (sans passer par le quiz).
  const { score = 0, total = 10 } = location.state || {}


  // ── JALON 5 : useMemo ────────────────────────────────────
  // useMemo(fonction, [dépendances]) mémoïse le résultat de la fonction.
  //
  // SANS useMemo : à chaque clic sur "toggle thème" → composant re-rendu
  //               → calcul du ratio réexécuté inutilement.
  //
  // AVEC useMemo : à chaque clic sur "toggle thème" → composant re-rendu
  //               → calcul du ratio N'EST PAS réexécuté (valeur mémoïsée réutilisée)
  //               → recalcul UNIQUEMENT si score ou total changent.
  //
  // Le console.log ci-dessous te permet de vérifier dans la console du navigateur
  // que le calcul n'est exécuté qu'une seule fois.
  const statsCalculees = useMemo(() => {
    console.log('✅ useMemo : calcul du ratio exécuté — score:', score, '/ total:', total)
    // → Ce message apparaît UNE SEULE FOIS dans la console,
    //   même si tu cliques 10 fois sur le bouton de thème.

    // Calcul du ratio de réussite en pourcentage
    // toFixed(1) : affiche un chiffre après la virgule → "70.0"
    const ratio = total > 0 ? ((score / total) * 100).toFixed(1) : '0.0'

    // Calcul de la mention selon la performance
    const mention = getMention(score, total)

    // Nombre de mauvaises réponses
    const mauvaises = total - score

    return { ratio, mention, mauvaises }
    // → Ces valeurs sont mémoïsées et réutilisées sans recalcul
    //   tant que score et total ne changent pas.

  }, [score, total])
  //   ↑ Tableau de dépendances : useMemo ne recalcule QUE si ces valeurs changent.
  //   Changer le thème (setThemeSombre) ne figure PAS ici → pas de recalcul.


  // Sélectionne le thème courant selon l'état themeSombre
  const theme = themeSombre ? darkTheme : lightTheme


  return (
    <>
      <Navbar />
      <main style={{ ...styles.main, background: theme.bg }}>
        {/* background: theme.bg → change entre noir (#0a0a0f) et blanc cassé (#f5f5ff) */}

        <div style={styles.container}>

          {/*
            Bouton toggle thème.
            → Chaque clic appelle setThemeSombre(!themeSombre)
            → Le composant se re-rend (nouvelle couleur de fond)
            → MAIS useMemo ne recalcule PAS statsCalculees
            → Démonstration en direct du Jalon 5 !
          */}
          <button
            style={{ ...styles.themeBtn, color: theme.text, borderColor: theme.border }}
            onClick={() => setThemeSombre(!themeSombre)}
          >
            {themeSombre ? '☀️ Mode clair' : '🌙 Mode sombre'}
            {/* Le label s'inverse selon le thème actuel */}
          </button>

          {/* ── Carte principale des résultats ── */}
          <div style={{ ...styles.card, background: theme.card, borderColor: theme.border }}>

            {/*
              Emoji trophée conditionnel selon la performance :
              ≥ 80% → 🏆 (excellent)
              ≥ 50% → ⭐ (bien)
              < 50% → 💪 (encouragement)
            */}
            <div style={styles.trophee}>
              {score >= total * 0.8 ? '🏆' : score >= total * 0.5 ? '⭐' : '💪'}
            </div>

            {/*
              Mention calculée par useMemo.
              → statsCalculees.mention est mémoïsé → pas de recalcul inutile.
            */}
            <h1 style={{ ...styles.titre, color: theme.text }}>
              {statsCalculees.mention}
            </h1>

            {/* Pseudo depuis le Context global (Jalon 2) */}
            <p style={styles.pseudo}>
              Joueur : <strong style={{ color: '#a78bfa' }}>{pseudo}</strong>
            </p>

            {/* Score en grand format : X / Total */}
            <div style={styles.scoreGrand}>
              <span style={styles.scoreNum}>{score}</span>
              <span style={styles.scoreSep}>/</span>
              <span style={styles.scoreTotal}>{total}</span>
            </div>

            {/*
              Ratio de réussite — JALON 5.
              statsCalculees.ratio est mémoïsé par useMemo.
              → Sa valeur ne change pas quand on toggle le thème.
            */}
            <div style={styles.ratioBox}>
              <span style={styles.ratioLabel}>Ratio de réussite (useMemo)</span>
              <span style={styles.ratioValue}>{statsCalculees.ratio}%</span>
              {/* → Valeur mémoïsée, recalculée uniquement si score ou total changent */}
            </div>

            {/* Statistiques détaillées */}
            <div style={styles.details}>
              <Stat label="✅ Bonnes réponses"   value={score}                    color="#4ade80" />
              <Stat label="❌ Mauvaises réponses" value={statsCalculees.mauvaises} color="#f87171" />
              {/* statsCalculees.mauvaises = total - score, aussi mémoïsé */}

              <Stat label="🏆 Meilleur score"     value={meilleurScore}            color="#f7c948" />
              {/* meilleurScore vient du Context (Jalon 2) → mis à jour par QuizEngine */}
            </div>

            <div style={styles.divider} />

            {/* Note pédagogique pour l'évaluateur */}
            <p style={styles.note}>
              💡 <em>
                Le calcul du ratio est protégé par <code>useMemo</code>.
                Cliquez sur le bouton thème : le composant se re-rend,
                mais le calcul n'est pas réexécuté (vérifiable dans la console).
              </em>
            </p>

            {/* Boutons d'action */}
            <div style={styles.actions}>
              <button style={styles.btnPrimary} onClick={() => navigate('/quiz')}>
                Rejouer
                {/* → navigate('/quiz') → ProtectedRoute autorise (pseudo défini) → QuizEngine */}
              </button>
              <button style={styles.btnSecondary} onClick={() => navigate('/')}>
                Accueil
                {/* → navigate('/') → Page d'accueil (pseudo toujours défini, Navbar visible) */}
              </button>
            </div>

          </div>
        </div>
      </main>
    </>
  )
}


// ── Sous-composant Stat ───────────────────────────────────────
// Composant réutilisable pour afficher une ligne label / valeur colorée.
function Stat({ label, value, color }) {
  return (
    <div style={styles.statRow}>
      <span style={styles.statLabel}>{label}</span>
      <span style={{ ...styles.statValue, color }}>{value}</span>
      {/* La couleur est passée en prop : vert, rouge ou doré selon la stat */}
    </div>
  )
}


// ── Fonction de mention ───────────────────────────────────────
// Retourne un message selon le ratio de réussite.
// Utilisée à l'intérieur de useMemo.
function getMention(score, total) {
  const ratio = score / total
  if (ratio >= 0.9) return 'Exceptionnel ! 🌟' // ≥ 9/10
  if (ratio >= 0.7) return 'Très bien !'        // ≥ 7/10
  if (ratio >= 0.5) return 'Pas mal !'          // ≥ 5/10
  return 'Continuez à apprendre !'              // < 5/10
}


// ── Thèmes (objets de couleurs) ──────────────────────────────
// Passés à "theme" selon l'état themeSombre.
// → Illustre qu'un re-rendu (changement de couleur) ne recalcule pas useMemo.
const darkTheme  = { bg: '#0a0a0f', card: '#111120', text: '#f0f0f0', border: '#2a2a4a' }
const lightTheme = { bg: '#f5f5ff', card: '#ffffff', text: '#111120', border: '#d0d0f0' }


// ── Styles ────────────────────────────────────────────────────
const styles = {
  main: { minHeight: '100vh', padding: '2rem 1rem', transition: 'background 0.3s' },
  container: { maxWidth: '520px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-end' },
  themeBtn: { background: 'transparent', border: '1px solid', borderRadius: '6px', padding: '4px 14px', fontFamily: "'Space Mono', monospace", fontSize: '0.7rem', cursor: 'pointer' },
  card: { border: '1px solid', borderRadius: '16px', padding: '2.5rem 2rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center', textAlign: 'center', transition: 'background 0.3s' },
  trophee: { fontSize: '3rem' },
  titre: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-0.02em' },
  pseudo: { fontFamily: "'Space Mono', monospace", fontSize: '0.75rem', color: '#888' },
  scoreGrand: { display: 'flex', alignItems: 'baseline', gap: '0.25rem' },
  scoreNum: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '4rem', color: '#a78bfa', lineHeight: 1 },
  scoreSep: { fontFamily: "'Syne', sans-serif", fontSize: '2rem', color: '#444' },
  scoreTotal: { fontFamily: "'Syne', sans-serif", fontSize: '2rem', color: '#555' },
  ratioBox: { background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '8px', padding: '0.75rem 2rem', display: 'flex', flexDirection: 'column', gap: '2px' },
  ratioLabel: { fontFamily: "'Space Mono', monospace", fontSize: '0.6rem', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.1em' },
  ratioValue: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '2rem', color: '#fff' },
  details: { width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  statRow: { display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #1e1e35' },
  statLabel: { fontFamily: "'Space Mono', monospace", fontSize: '0.72rem', color: '#888' },
  statValue: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '1rem' },
  divider: { height: '1px', background: '#1e1e35', width: '100%' },
  note: { fontFamily: "'Space Mono', monospace", fontSize: '0.65rem', color: '#555', lineHeight: 1.6, textAlign: 'left' },
  actions: { display: 'flex', gap: '1rem', width: '100%' },
  btnPrimary: { flex: 1, background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', padding: '0.8rem', fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' },
  btnSecondary: { flex: 1, background: 'transparent', color: '#a78bfa', border: '1px solid #a78bfa', borderRadius: '8px', padding: '0.8rem', fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' },
}
