// ============================================================
// src/hooks/useFetch.js — JALON 1 : Custom Hook réseau
// ============================================================
// PROBLÈME RÉSOLU : Si on écrivait le fetch() directement dans QuizEngine,
// le composant graphique serait pollué par de la logique réseau.
// Séparation des responsabilités : le composant s'occupe de l'affichage,
// ce hook s'occupe de la tuyauterie réseau.
//
// EFFET SUR L'INTERFACE :
//   - Tant que la requête est en cours  → loading=true  → affiche "Chargement…"
//   - Si la requête échoue             → error≠null    → affiche le message d'erreur
//   - Si la requête réussit            → data contient les questions → le quiz s'affiche

import { useState, useEffect } from 'react'

// useFetch est un Custom Hook : une fonction préfixée "use" qui utilise des hooks React.
// Elle encapsule toute la logique fetch et retourne 3 valeurs utilisables dans n'importe quel composant.
//
// @param {string} url  - L'URL à appeler (ex: '/questions.json')
// @returns {{ data, loading, error }}
export function useFetch(url) {

  // État 1 : data — contiendra le tableau de questions une fois chargé (null au départ)
  // → Quand data change, QuizEngine se re-rend et affiche les questions
  const [data, setData] = useState(null)

  // État 2 : loading — true pendant le chargement, false une fois terminé
  // → QuizEngine affiche un écran de chargement tant que loading est true
  const [loading, setLoading] = useState(true)

  // État 3 : error — null si tout va bien, string si une erreur survient
  // → QuizEngine affiche un message d'erreur si error n'est pas null
  const [error, setError] = useState(null)


  // useEffect déclenche le fetch après le premier rendu du composant.
  // Le tableau [url] signifie : "refaire le fetch si l'URL change".
  useEffect(() => {

    // Réinitialisation des états à chaque nouvel appel (changement d'URL).
    // Évite d'afficher d'anciennes données pendant le nouveau chargement.
    setLoading(true)  // → Réaffiche l'écran de chargement
    setError(null)    // → Efface toute erreur précédente
    setData(null)     // → Efface les anciennes données

    // AbortController : permet d'annuler la requête si le composant
    // est démonté avant la fin du chargement (évite les fuites mémoire).
    const controller = new AbortController()

    // Lancement de la requête réseau vers l'URL fournie.
    // { signal: controller.signal } lie la requête au contrôleur d'annulation.
    fetch(url, { signal: controller.signal })

      // Étape 1 : On reçoit la réponse HTTP.
      // Si le statut est 4xx ou 5xx, res.ok = false → on lève une erreur manuellement.
      .then((res) => {
        if (!res.ok) throw new Error(`Erreur HTTP : ${res.status}`)
        return res.json() // Convertit le corps de la réponse en objet JavaScript
      })

      // Étape 2 : On reçoit les données JSON parsées (le tableau de questions).
      .then((json) => {
        setData(json)       // → Stocke les questions → QuizEngine peut les afficher
        setLoading(false)   // → Masque l'écran de chargement → affiche le quiz
      })

      // Étape 3 : Gestion des erreurs réseau ou JSON invalide.
      .catch((err) => {
        // Si c'est une annulation (composant démonté), on ignore silencieusement.
        if (err.name === 'AbortError') return

        setError(err.message) // → QuizEngine affiche le message d'erreur
        setLoading(false)     // → Masque l'écran de chargement
      })

    // Cleanup : appelé quand le composant se démonte ou quand l'URL change.
    // Annule la requête en cours pour éviter de modifier le state
    // d'un composant qui n'existe plus (fuite mémoire).
    return () => controller.abort()

  }, [url]) // Dépendance : se relance uniquement si l'URL change


  // Retourne les 3 états sous forme d'objet destructurable.
  // Utilisation dans QuizEngine :
  // const { data: questions, loading, error } = useFetch('/questions.json')
  return { data, loading, error }
}
