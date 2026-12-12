// TestimonialForm.jsx
// Formulaire de dépôt d'un témoignage, affiché dans une modale.
// Choix de conception : envoyé avec le statut "pending" — rien n'est publié
// sans validation dans le dashboard. La case de consentement est obligatoire.

// ── React
import { useState, useEffect } from 'react'

// ── API
import { submitTestimonial, uploadFile, fetchMissions } from '../../services/api'

// ── Composants UI
import Button from '../ui/Button'

// ── Traduction des textes fixes (tâche 135) et lien interne (« /en » ajouté sur les pages anglaises)
import useTranslation from '../../i18n/useTranslation'
import Link from '../../i18n/LocalizedLink'
import { countryLabel } from '../../utils/countryLabel'

// Types de mission : valeurs enregistrées (inchangées) ; libellé affiché = testimonialForm.types.<valeur>
const TYPES = ['individuel', 'service_civique', 'groupe_jeunes', 'conge_solidaire']

function TestimonialForm({ onClose }) {
  const { t, lang } = useTranslation()

  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    type: '',
    destination: '', // contient désormais l'id de la mission (string issue du select), pas le pays
    quote: '',
    photo: null,
    rgpd: false,
  })

  const [submitted, setSubmitted] = useState(false)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [destinations, setDestinations] = useState([]) // tableau de missions { id, country }, plus de strings
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(false) // échec d'envoi (serveur injoignable…), texte traduit à l'affichage

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value,
      ...(name === 'type' ? { destination: '' } : {})
    }))

    // Génère une prévisualisation locale si un fichier photo est sélectionné
    if (name === 'photo' && files[0]) {
      setPhotoPreview(URL.createObjectURL(files[0]))
    }

    // Efface l'erreur du champ dès que l'utilisateur le corrige
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  // ── Validation — retourne un objet { champ: message } des erreurs trouvées
  const validate = () => {
    const newErrors = {}

    if (!form.prenom.trim())  newErrors.prenom  = t('forms.firstNameRequired')
    if (!form.nom.trim())     newErrors.nom     = t('forms.lastNameRequired')
    if (!form.type)           newErrors.type    = t('testimonialForm.typeRequired')
    if ((form.type === 'individuel' || form.type === 'service_civique') && !form.destination) {
      newErrors.destination = t('testimonialForm.destinationRequired')
    }
    if (!form.quote.trim())   newErrors.quote   = t('testimonialForm.quoteRequired')
    if (!form.rgpd)           newErrors.rgpd    = t('testimonialForm.rgpdRequired')

    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitError(false)
    try {
      // Si une photo a été sélectionnée, on l'upload d'abord pour obtenir son URL
      let avatarUrl = null
      if (form.photo) {
        avatarUrl = await uploadFile(form.photo)
      }

      // mission_id : uniquement pour le volontariat individuel, où l'utilisateur
      // choisit une destination précise (1 pays = 1 mission active, cf. vérification BDD).
      // Les autres types (service civique, groupe jeune, congé de solidarité) ne sont pas
      // rattachés à une mission précise pour l'instant → null (à valider si besoin d'évoluer).
      await submitTestimonial({
        author_name: `${form.prenom} ${form.nom}`,
        content: form.quote,
        mission_id: form.destination ? Number(form.destination) : null,
        avatar_url: avatarUrl,
        annee: new Date().getFullYear(),
        mois: new Date().getMonth() + 1,
        type: form.type,
        consent_given: form.rgpd,
        // Langue d'origine : celle du site sur lequel le témoignage est écrit (jamais traduit, tâche 135)
        language: lang,
      })
      setSubmitted(true)
    } catch (err) {
      console.error(err)
      setSubmitError(true)
    }
  }

  // Récupère dynamiquement les missions actives du type sélectionné — seuls
  // "individuel" et "service_civique" ont plusieurs pays à choisir. Se
  // recharge à chaque changement de type.
  useEffect(() => {
    if (form.type !== 'individuel' && form.type !== 'service_civique') return

    const apiType = form.type === 'individuel' ? 'volontariat_individuel' : 'service_civique'
    fetchMissions({ type: apiType })
      .then(missions => setDestinations(missions))
      .catch(console.error)
  }, [form.type])

  // Libère l'URL de prévisualisation quand elle n'est plus utilisée (évite une fuite mémoire)
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  const inputClass = "text-body text-primary border border-surface-dark rounded-xl px-4 py-2 bg-surface focus:outline-none focus:border-primary"
  const errorInputClass = "text-body text-primary border border-red-400 rounded-xl px-4 py-2 bg-surface focus:outline-none focus:border-red-500"

  // ── Message de confirmation après soumission réussie
  // h3-style mb-0 : dans flex flex-col gap-sm, marge redondante avec gap
  if (submitted) return (
    <div className="flex flex-col items-center gap-sm py-8 text-center">
      <p className="h3-style text-primary mb-0">{t('testimonialForm.thanks')}</p>
      <p className="text-body text-primary/60">{t('testimonialForm.pending')}</p>
      <Button label={t('testimonialForm.close')} variant="secondary" onClick={onClose} />
    </div>
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-sm">

      {/* Champs prénom + nom côte à côte — empilés sur mobile */}
      <div className="flex flex-col sm:flex-row gap-sm">
        <div className="flex flex-col gap-xs flex-1">
          {/* text-eyebrow mb-0 : gap-xs du parent gère l'espacement avec l'input */}
          <label className="text-eyebrow text-primary/60 mb-0">{t('forms.firstName')} *</label>
          <input
            name="prenom" value={form.prenom} onChange={handleChange}
            className={errors.prenom ? errorInputClass : inputClass}
          />
          {errors.prenom && <span className="text-caption text-red-500">{errors.prenom}</span>}
        </div>
        <div className="flex flex-col gap-xs flex-1">
          <label className="text-eyebrow text-primary/60 mb-0">{t('forms.lastName')} *</label>
          <input
            name="nom" value={form.nom} onChange={handleChange}
            className={errors.nom ? errorInputClass : inputClass}
          />
          {errors.nom && <span className="text-caption text-red-500">{errors.nom}</span>}
        </div>
      </div>

      {/* Menu déroulant type de mission */}
      <div className="flex flex-col gap-xs">
        <label className="text-eyebrow text-primary/60 mb-0">{t('testimonialForm.type')} *</label>
        <select
          name="type" value={form.type} onChange={handleChange}
          className={errors.type ? errorInputClass : inputClass}
        >
          <option value="">{t('testimonialForm.typePlaceholder')}</option>
          {TYPES.map(type => (
            <option key={type} value={type}>{t(`testimonialForm.types.${type}`)}</option>
          ))}
        </select>
        {errors.type && <span className="text-caption text-red-500">{errors.type}</span>}
      </div>

      {/* Menu déroulant destination — affiché uniquement pour le volontariat individuel et le service civique */}
      {/* value = id de la mission (résolu directement en mission_id à la soumission) */}
      {(form.type === 'individuel' || form.type === 'service_civique') && (
        <div className="flex flex-col gap-xs">
          <label className="text-eyebrow text-primary/60 mb-0">{t('testimonialForm.destination')} *</label>
          <select
            name="destination" value={form.destination} onChange={handleChange}
            className={errors.destination ? errorInputClass : inputClass}
          >
            <option value="">{t('testimonialForm.destinationPlaceholder')}</option>
            {destinations.map(mission => (
              <option key={mission.id} value={mission.id}>{countryLabel(mission, lang)}</option>
            ))}
          </select>
          {errors.destination && <span className="text-caption text-red-500">{errors.destination}</span>}
        </div>
      )}

      {/* Zone de texte témoignage — limité à 280 caractères */}
      <div className="flex flex-col gap-xs">
        <label className={`text-eyebrow mb-0 ${
          form.quote.length >= 260 ? 'text-red-500' :
          form.quote.length >= 224 ? 'text-orange-400' :
          'text-primary/60'
        }`}>
          {t('testimonialForm.quote', { count: form.quote.length })}
        </label>
        <textarea
          name="quote"
          value={form.quote}
          onChange={handleChange}
          maxLength={280}
          rows={4}
          className={`${errors.quote ? errorInputClass : inputClass} resize-none`}
        />
        {errors.quote && <span className="text-caption text-red-500">{errors.quote}</span>}
      </div>

      {/* Champ photo — optionnel */}
      <div className="flex flex-col gap-xs">
        <label className="text-eyebrow text-primary/60 mb-0">{t('testimonialForm.photo')}</label>
        <input
          name="photo"
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="text-body text-primary/60 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-body file:bg-surface-mid file:text-primary hover:file:bg-surface-dark cursor-pointer"
        /> 
        {photoPreview && (
          <img
            loading="lazy"
            src={photoPreview}
            alt={t('testimonialForm.photoPreview')}
            className="w-20 h-20 rounded-full object-cover mt-2"
          />
        )}
        <span className="text-caption text-primary/60 leading-relaxed">
          {t('testimonialForm.photoHelp')}
        </span>
      </div>

      {/* Case à cocher RGPD — obligatoire avant soumission */}
      <div className="flex flex-col gap-xs">
        <label className="flex items-start gap-xs cursor-pointer">
          <input
            name="rgpd"
            type="checkbox"
            checked={form.rgpd}
            onChange={handleChange}
            className="mt-1 shrink-0 accent-accent"
          />
          <span className="text-caption text-primary/60 leading-relaxed">
            {t('testimonialForm.rgpdBefore')}
            <Link to="/confidentialite" className="link-inline text-accent-2">{t('forms.privacyPolicy')}</Link>.
          </span>
        </label>
        {errors.rgpd && <span className="text-caption text-red-500">{errors.rgpd}</span>}
      </div>

      <span className="text-caption text-primary/60 leading-relaxed">{t('forms.requiredFields')}</span>

      {/* Erreur d'envoi — affichée dans le formulaire (role="alert" : lue par les lecteurs d'écran) */}
      {submitError && (
        <p role="alert" className="text-caption text-red-500">{t('testimonialForm.submitError')}</p>
      )}

      {/* Boutons — annuler ou soumettre */}
      <div className="flex flex-col sm:flex-row gap-sm">
        <Button label={t('testimonialForm.cancel')} variant="secondary" onClick={onClose} />
        <Button label={t('testimonialForm.submit')} variant="primary" type="submit" />
      </div>

    </form>
  )
}

export default TestimonialForm