// ContactForm.jsx
// Formulaire de contact — prénom, nom, email, sujet, message, RGPD

// ── React
import { useState, useId } from 'react'
// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../../i18n/LocalizedLink'

// ── Composants UI
import Button from '../ui/Button'

// ── API
import { sendContactMessage } from '../../services/api'

// ── Traduction des textes fixes (tâche 135)
import useTranslation from '../../i18n/useTranslation'

// Sujets proposés : value = texte envoyé dans l'e-mail de l'association (reste en français), labelKey = libellé affiché
const SUBJECTS = [
  { value: 'Mission volontariat', labelKey: 'contactForm.subjects.mission' },
  { value: 'Service civique', labelKey: 'contactForm.subjects.serviceCivique' },
  { value: 'Voyage groupe jeune', labelKey: 'contactForm.subjects.groupeJeunes' },
  { value: 'Congé de solidarité', labelKey: 'contactForm.subjects.congeSolidaire' },
  { value: 'Don', labelKey: 'contactForm.subjects.don' },
  { value: 'Partenariat', labelKey: 'contactForm.subjects.partenariat' },
  { value: 'Autre', labelKey: 'contactForm.subjects.autre' },
]

function ContactForm() {
  const { t, lang } = useTranslation()

  // Préfixe unique pour relier chaque libellé à son champ (htmlFor ↔ id) : un lecteur d'écran annonce
  // ainsi « Prénom, champ de saisie » au lieu de « champ de saisie » (accessibilité, tâche 134)
  const uid = useId()

  // ── État local — champs du formulaire
  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    sujet: '',
    message: '',
    rgpd: false,
  })

  // ── État d'envoi — null | loading | success | error
  const [status, setStatus] = useState(null)
  const [errors, setErrors] = useState({})
  // Message d'erreur d'envoi renvoyé par services/api (affiché sous le formulaire)
  const [submitError, setSubmitError] = useState('')

  // ── Mise à jour d'un champ — gère texte et checkbox
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))

    // Efface l'erreur du champ dès que l'utilisateur le corrige
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  // ── Validation — retourne un objet { champ: message } des erreurs trouvées
  const validate = () => {
    const newErrors = {}

    if (!form.prenom.trim()) newErrors.prenom = t('forms.firstNameRequired')
    if (!form.nom.trim())    newErrors.nom    = t('forms.lastNameRequired')

    if (!form.email.trim()) {
      newErrors.email = t('contactForm.emailRequired')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = t('contactForm.emailInvalid')
    }

    if (!form.sujet)             newErrors.sujet   = t('contactForm.subjectRequired')
    if (!form.message.trim())    newErrors.message = t('contactForm.messageRequired')
    if (!form.rgpd)              newErrors.rgpd    = t('contactForm.rgpdRequired')

    return newErrors
  }

  // ── Soumission du formulaire — envoi vers l'API contact
  const handleSubmit = async (e) => {
    e.preventDefault()

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setStatus('loading')
    setSubmitError('')
    try {
      await sendContactMessage(form)
      setStatus('success')
      setForm({ prenom: '', nom: '', email: '', sujet: '', message: '', rgpd: false })
    } catch (err) {
      // Message préparé par services/api (serveur injoignable, champ trop long...), rédigé en français :
      // affiché tel quel en français, remplacé par le message générique dans les autres langues
      setSubmitError(lang === 'fr' ? err.message : '')
      setStatus('error')
    }
  }

  // ── Classes CSS communes pour tous les champs
  const inputClass = "text-body text-primary border border-surface-dark rounded-xl px-4 py-3 bg-surface focus:outline-none focus:border-primary w-full"
  const errorInputClass = "text-body text-primary border border-red-400 rounded-xl px-4 py-3 bg-surface focus:outline-none focus:border-red-500 w-full"

  // ── Message de succès après envoi
  // h3-style n'a plus de marge automatique (retirée du CSS) — pas de gap parent ici,
  // donc mb-2 reste nécessaire en dur pour espacer le titre du texte suivant
  if (status === 'success') return (
    <div className="bg-accent-2/10 rounded-xl p-8 text-center">
      <p className="h3-style text-primary mb-2">{t('contactForm.successTitle')}</p>
      <p className="text-body text-primary/90">{t('contactForm.successText')}</p>
      <div className="mt-4">
        <Button label={t('contactForm.sendAnother')} variant="secondary" onClick={() => setStatus(null)} />
      </div>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-sm">

      {/* Champs prénom + nom côte à côte — empilés sur mobile */}
      <div className="flex flex-col sm:flex-row gap-sm">
        <div className="flex flex-col gap-xs flex-1">
          {/* text-eyebrow mb-0 : gap-xs du parent gère déjà l'espacement avec l'input */}
          <label htmlFor={`${uid}-prenom`} className="text-eyebrow text-primary/90 mb-0">{t('forms.firstName')} *</label>
          <input
            id={`${uid}-prenom`} name="prenom" value={form.prenom} onChange={handleChange}
            className={errors.prenom ? errorInputClass : inputClass}
          />
          {errors.prenom && <span className="text-caption text-red-500">{errors.prenom}</span>}
        </div>
        <div className="flex flex-col gap-xs flex-1">
          <label htmlFor={`${uid}-nom`} className="text-eyebrow text-primary/90 mb-0">{t('forms.lastName')} *</label>
          <input
            id={`${uid}-nom`} name="nom" value={form.nom} onChange={handleChange}
            className={errors.nom ? errorInputClass : inputClass}
          />
          {errors.nom && <span className="text-caption text-red-500">{errors.nom}</span>}
        </div>
      </div>

      {/* Champ email */}
      <div className="flex flex-col gap-xs">
        <label htmlFor={`${uid}-email`} className="text-eyebrow text-primary/90 mb-0">{t('contactForm.email')} *</label>
        <input
          id={`${uid}-email`} name="email" type="email" value={form.email} onChange={handleChange}
          className={errors.email ? errorInputClass : inputClass}
        />
        {errors.email && <span className="text-caption text-red-500">{errors.email}</span>}
      </div>

      {/* Menu déroulant sujet */}
      <div className="flex flex-col gap-xs">
        <label htmlFor={`${uid}-sujet`} className="text-eyebrow text-primary/90 mb-0">{t('contactForm.subject')} *</label>
        <select
          id={`${uid}-sujet`} name="sujet" value={form.sujet} onChange={handleChange}
          className={errors.sujet ? errorInputClass : inputClass}
        >
          <option value="">{t('contactForm.subjectPlaceholder')}</option>
          {SUBJECTS.map(subject => (
            <option key={subject.value} value={subject.value}>{t(subject.labelKey)}</option>
          ))}
        </select>
        {errors.sujet && <span className="text-caption text-red-500">{errors.sujet}</span>}
      </div>

      {/* Zone de message libre */}
      <div className="flex flex-col gap-xs">
        <label htmlFor={`${uid}-message`} className="text-eyebrow text-primary/90 mb-0">{t('contactForm.message')} *</label>
        <textarea
          id={`${uid}-message`} name="message" value={form.message} onChange={handleChange} rows={6}
          className={`${errors.message ? errorInputClass : inputClass} resize-none`}
        />
        {errors.message && <span className="text-caption text-red-500">{errors.message}</span>}
      </div>

      {/* Case à cocher RGPD — obligatoire */}
      <div className="flex flex-col gap-xs">
        <label className="flex items-start gap-xs cursor-pointer">
          <input
            name="rgpd"
            type="checkbox"
            checked={form.rgpd}
            onChange={handleChange}
            className="mt-1 shrink-0 accent-accent"
          />
          <span className="text-caption text-primary/90 leading-relaxed">
            {t('contactForm.rgpdBefore')}
            <Link to="/confidentialite" className="link-inline text-accent-2">{t('forms.privacyPolicy')}</Link>.
          </span>
        </label>
        {errors.rgpd && <span className="text-caption text-red-500">{errors.rgpd}</span>}
      </div>

      <span className="text-caption text-primary/90 leading-relaxed">{t('forms.requiredFields')}</span>

      {/* Message d'erreur si l'envoi échoue */}
      {status === 'error' && (
        <p className="text-body text-accent">{submitError || t('contactForm.genericError')}</p>
      )}

      {/* Bouton de soumission — désactivé uniquement pendant l'envoi */}
      <Button
        label={status === 'loading' ? t('contactForm.sending') : t('contactForm.submit')}
        variant="primary"
        type="submit"
        disabled={status === 'loading'}
      />

    </form>
  )
}

export default ContactForm