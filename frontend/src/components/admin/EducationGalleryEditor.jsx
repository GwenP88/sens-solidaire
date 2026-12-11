// EducationGalleryEditor.jsx
// Page Galerie du dashboard, domaine « Éducation & sensibilisation » : photos de chaque section (carrousel « En images »).

import { useState, useEffect } from 'react'
import {
  fetchAdminEducationSections, fetchAdminEducationSectionById, updateEducationSectionMedia,
} from '../../services/api'
import AdminFileUpload from './AdminFileUpload'

// Même limite que le formulaire de section (EducationSectionFormPage.jsx)
const MAX_PHOTOS = 15

// Photo au format de l'API
const toApiImage = (p) => ({ file_url: p.file_url, label: p.label || null })

function EducationGalleryEditor() {
  const [sections, setSections] = useState([])
  const [loadingSections, setLoadingSections] = useState(true)
  const [sectionId, setSectionId] = useState('')

  const [photos, setPhotos] = useState([])
  const [loadingPhotos, setLoadingPhotos] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  // ── Liste des sections, dans l'ordre de la page ──
  useEffect(() => {
    fetchAdminEducationSections()
      .then(list => {
        setSections(list)
        if (list.length > 0) setSectionId(String(list[0].id))
      })
      .catch(err => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoadingSections(false))
  }, [])

  // ── Photos de la section choisie ──
  useEffect(() => {
    if (!sectionId) return
    let cancelled = false
    setLoadingPhotos(true)
    setMessage(null)
    fetchAdminEducationSectionById(sectionId)
      .then(section => {
        if (cancelled) return
        setPhotos((section.images || []).map(m => ({ file_url: m.file_url, label: m.label || '' })))
      })
      .catch(err => { if (!cancelled) setMessage({ type: 'error', text: err.message }) })
      .finally(() => { if (!cancelled) setLoadingPhotos(false) })
    return () => { cancelled = true }
  }, [sectionId])

  // ── Enregistrement ──
  // Le serveur enregistre photos ET boutons ensemble : on relit les boutons actuels de la section
  // juste avant, et on les renvoie tels quels (sinon ils seraient effacés).
  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const section = await fetchAdminEducationSectionById(sectionId)
      const buttons = (section.buttons || []).map(b => ({ label: b.label, url: b.file_url }))
      await updateEducationSectionMedia(Number(sectionId), { images: photos.map(toApiImage), buttons })
      setMessage({ type: 'success', text: 'Photos enregistrées.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  if (loadingSections) return <p className="text-dash-legend text-sm italic">Chargement...</p>
  if (sections.length === 0) {
    return <p className="text-dash-legend text-sm italic">Aucune section pour le moment. Créez d'abord une section dans « Éducation ».</p>
  }

  return (
    <div className="flex flex-col gap-4">

      <div className="flex flex-col gap-1 md:max-w-sm">
        <label htmlFor="gallery-education-section" className="text-sm font-medium text-dash-text">Section</label>
        <select
          id="gallery-education-section"
          value={sectionId}
          onChange={e => setSectionId(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
        >
          {sections.map(s => (
            <option key={s.id} value={String(s.id)}>
              {s.title}{s.is_active ? '' : ' (masquée)'}
            </option>
          ))}
        </select>
      </div>

      {loadingPhotos ? (
        <p className="text-dash-legend text-sm italic">Chargement des photos...</p>
      ) : (
        <>
          <AdminFileUpload
            value={photos}
            onChange={setPhotos}
            accept="image/*"
            maxFiles={MAX_PHOTOS}
            imageType="gallery"
            showLabel={true}
            layout="grid"
            helperText={`Formats : JPG, JPEG, PNG, WEBP, AVIF, SVG. ${MAX_PHOTOS} photos au maximum. Elles s'affichent dans le carrousel « En images » sous la section.`}
          />
          {message && (
            <p className={`text-sm ${message.type === 'error' ? 'text-dash-danger' : 'text-dash-success'}`}>
              {message.text}
            </p>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="self-start px-6 py-2 text-sm font-medium bg-dash-editorial text-white rounded-lg hover:bg-dash-editorial/90 disabled:opacity-50 transition-colors"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer les photos'}
          </button>
        </>
      )}

    </div>
  )
}

export default EducationGalleryEditor
