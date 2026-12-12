// EducationGalleryEditor.jsx
// Page Galerie du dashboard, domaine « Éducation & sensibilisation » : photos de chaque section (carrousel « En images »).
// Seul endroit du dashboard où se gèrent ces photos (le formulaire de section ne gère que les boutons).

import { useState, useEffect } from 'react'
import {
  fetchAdminEducationSections, fetchAdminEducationSectionById, updateEducationSectionPhotos,
} from '../../services/api'
import AdminFileUpload from './AdminFileUpload'

// Nombre maximum de photos par section
const MAX_PHOTOS = 15

// Photo au format de l'API
const toApiImage = (p) => ({ file_url: p.file_url, label: p.label || null, label_en: p.label_en || null })

const selectClass = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30'

// domaineSelect : sélecteur « Domaine » de la page Galerie, placé sur la même ligne que « Section »
// (même grille que le domaine Missions : Domaine · Type · Pays)
function EducationGalleryEditor({ domaineSelect }) {
  const [sections, setSections] = useState([])
  const [loadingSections, setLoadingSections] = useState(true)
  const [sectionId, setSectionId] = useState('')

  const [photos, setPhotos] = useState([])
  // Section dont les photos sont chargées : tant qu'elle diffère de la section choisie, l'éditeur
  // reste masqué (sinon « Enregistrer » enverrait une liste vide ou celle d'une autre section → photos effacées)
  const [loadedFor, setLoadedFor] = useState(null)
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
    fetchAdminEducationSectionById(sectionId)
      .then(section => {
        if (cancelled) return
        setPhotos((section.images || []).map(m => ({ file_url: m.file_url, label: m.label || '', label_en: m.label_en || '' })))
        setLoadedFor(sectionId)
        setMessage(null)
      })
      .catch(err => { if (!cancelled) setMessage({ type: 'error', text: err.message }) })
    return () => { cancelled = true }
  }, [sectionId])

  // ── Enregistrement : photos seules, les boutons de la section ne sont pas touchés ──
  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      await updateEducationSectionPhotos(Number(sectionId), photos.map(toApiImage))
      setMessage({ type: 'success', text: 'Photos enregistrées.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  const noSection = !loadingSections && sections.length === 0

  return (
    <>
      {/* ── Filtres : Domaine · Section, sur une ligne ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {domaineSelect}

        <div className="flex flex-col gap-1">
          <label htmlFor="gallery-education-section" className="text-sm font-medium text-dash-text">Section</label>
          <select
            id="gallery-education-section"
            value={sectionId}
            onChange={e => setSectionId(e.target.value)}
            disabled={loadingSections || noSection}
            className={selectClass}
          >
            {(loadingSections || noSection) && (
              <option value="">{loadingSections ? 'Chargement...' : 'Aucune section'}</option>
            )}
            {sections.map(s => (
              <option key={s.id} value={String(s.id)}>
                {s.title}{s.is_active ? '' : ' (masquée)'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Éditeur des photos ── */}
      {noSection ? (
        <p className="text-dash-legend text-sm italic">Aucune section pour le moment. Créez d'abord une section dans « Éducation ».</p>
      ) : sectionId && (
        <div className="flex flex-col gap-4">
          {loadedFor !== sectionId ? (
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
                showLabelEn={true}
                layout="grid"
                gridCols="md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" // 2 colonnes dès 768px, 3 dès 1024px, 4 dès 1440px
                helperText={`Formats : JPG, JPEG, PNG, WEBP, AVIF, SVG. ${MAX_PHOTOS} photos au maximum. Elles s'affichent dans le carrousel « En images » sous la section.`}
              />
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
      )}

      {message && (
        <p className={`text-sm mt-4 ${message.type === 'error' ? 'text-dash-danger' : 'text-dash-success'}`}>
          {message.text}
        </p>
      )}
    </>
  )
}

export default EducationGalleryEditor
