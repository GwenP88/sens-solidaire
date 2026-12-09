// hooks/useAdminForm.js
// État d'un formulaire du dashboard : valeurs, erreurs par champ, et effacement de l'erreur dès que le champ est corrigé.

import { useState, useCallback } from 'react'

export default function useAdminForm(initialData) {
  const [formData, setFormData] = useState(initialData)
  const [fieldErrors, setFieldErrors] = useState({})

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

  return { formData, setFormData, fieldErrors, setFieldErrors, setField, handleChange, clearFieldError }
}
