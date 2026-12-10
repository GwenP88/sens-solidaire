// hooks/useAdminForm.js
// État d'un formulaire du dashboard : valeurs, erreurs par champ, message général, et même réaction partout quand l'enregistrement échoue.

import { useState, useCallback } from 'react'
import { ADMIN_ERRORS } from '../utils/adminErrors'

export default function useAdminForm(initialData) {
  const [formData, setFormData] = useState(initialData)
  const [fieldErrors, setFieldErrors] = useState({})
  // Message général affiché en haut du formulaire (FormErrorBanner)
  const [error, setError] = useState(null)

  // Retire l'erreur d'un champ (sans nouveau rendu si le champ n'en avait pas)
  const clearFieldError = useCallback((name) => {
    setFieldErrors(prev => (prev[name] ? { ...prev, [name]: null } : prev))
  }, [])

  // Pour les valeurs qui ne viennent pas d'un <input> : photos, listes, cases France / Suisse...
  const setField = useCallback((name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }))
    clearFieldError(name)
  }, [clearFieldError])

  // Pour les <input>, <textarea> et <select> : le champ est désigné par leur attribut name
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target
    setField(name, type === 'checkbox' ? checked : value)
  }, [setField])

  // Affiche le message en haut du formulaire et y remonte : sinon, un message
  // hors de l'écran laisse croire que le bouton « Enregistrer » ne fait rien
  const showFormError = useCallback((message) => {
    setError(message)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Formulaire incomplet : champs signalés en rouge + message commun à tous les formulaires
  const failValidation = useCallback((errors) => {
    setFieldErrors(errors)
    showFormError(ADMIN_ERRORS.incomplete)
  }, [showFormError])

  return {
    formData, setFormData, fieldErrors, setFieldErrors, setField, handleChange, clearFieldError,
    error, setError, showFormError, failValidation,
  }
}
