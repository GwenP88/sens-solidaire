// ════════════════════════════════════════════════════════════════
// GaleriePage.jsx
// Gestion centralisée des galeries photo — dashboard admin.
// 3 sélecteurs en cascade : Domaine → Type → Pays.
// Par défaut : "Tous les types" + "Tous les pays" — vue combinée en
// lecture/gestion seule (case "Toujours afficher" + suppression), pas
// d'upload possible dans ce mode (impossible de savoir à quelle galerie
// rattacher une nouvelle photo sans avoir choisi un type et un pays précis).
// Groupe jeunes / Congé de solidarité n'ont PAS de notion de pays — une seule
// galerie par type, pas rattachée à une mission (voir galleryController.js
// côté backend). Le sélecteur "Pays" n'est affiché que pour un type qui a des
// pays (Volontariat individuel, Service Civique).
// Domaine « Éducation & sensibilisation » : photos de chaque section, dans EducationGalleryEditor.
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react'
import {
  fetchAdminMissions, fetchAdminMissionById, updateMissionMedia,
  fetchAdminTypeGallery, updateTypeGalleryMedia,
} from '../../services/api'
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import EducationGalleryEditor from '../../components/admin/EducationGalleryEditor'
import ConfirmModal from '../../components/admin/ConfirmModal'
import ErrorModal from '../../components/admin/ErrorModal'
import { ADMIN_ERRORS } from '../../utils/adminErrors'
import ConfirmMessage from '../../components/admin/ConfirmMessage'

const DOMAINES = [
  { value: 'missions', label: 'Missions' },
  { value: 'education', label: 'Éducation & sensibilisation' },
]

// Valeur du choix "Tous les types" dans le sélecteur
const ALL_TYPES = 'all'

const TYPES = [
  { value: ALL_TYPES, label: 'Tous les types' },
  { value: 'volontariat_individuel', label: 'Volontariat individuel' },
  { value: 'service_civique', label: 'Service Civique' },
  { value: 'groupe_jeunes', label: 'Groupe jeunes' },
  { value: 'conge_solidaire', label: 'Congé de solidarité' },
]

// Types sans notion de pays — une seule galerie, pas de mission derrière
const TYPE_ONLY_TYPES = ['groupe_jeunes', 'conge_solidaire']

const typeLabel = (value) => TYPES.find(t => t.value === value)?.label || value

// Photo au format attendu par l'API
const toApiImage = (p) => ({
  file_url: p.file_url,
  label: p.label || null,
  label_en: p.label_en || null, // légende anglaise (tâche 135)
  force_display: p.force_display || false,
})

// Photo d'une galerie, avec son origine (mission ou galerie de type) :
// sert à enregistrer une modification au bon endroit en vue combinée
const toCombinedPhoto = (m, source) => ({
  file_url: m.file_url,
  label: m.label || '',
  label_en: m.label_en || '',
  force_display: m.force_display || false,
  ...source,
})

// Deux photos viennent-elles de la même galerie ?
const sameSource = (a, b) =>
  a.sourceKind === b.sourceKind &&
  (a.sourceKind === 'mission' ? a.missionId === b.missionId : a.galleryType === b.galleryType)

function GaleriePage() {
  const [domaine, setDomaine] = useState('missions')
  const [type, setType] = useState(ALL_TYPES)
  const [missions, setMissions] = useState([])
  const [selectedMissionId, setSelectedMissionId] = useState('')
  const [loading, setLoading] = useState(true)

  // ── Mode "un seul pays" ET mode "galerie par type" — même éditeur, source différente ──
  const [galleryPhotos, setGalleryPhotos] = useState([])
  const [loadingGallery, setLoadingGallery] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState(null)

  // ── Vue combinée ("Tous les types" ou "Tous les pays") ──
  const [allPhotos, setAllPhotos] = useState([]) // [{ ...media, sourceKind, missionId | galleryType, sourceLabel }]
  const [loadingAll, setLoadingAll] = useState(false)
  const [photoToDelete, setPhotoToDelete] = useState(null)
  const [actionError, setActionError] = useState(null)

  const isMissions = domaine === 'missions'
  const isAllTypes = type === ALL_TYPES
  const isTypeOnlyGallery = TYPE_ONLY_TYPES.includes(type)
  const isAllCountries = selectedMissionId === 'all'
  const isCombinedView = isAllTypes || (!isTypeOnlyGallery && isAllCountries)
  const showCountrySelect = !isAllTypes && !isTypeOnlyGallery

  // Charge les missions du type sélectionné (toutes pour "Tous les types"),
  // et met "Tous les pays" par défaut — inutile pour les types sans pays
  useEffect(() => {
    if (isTypeOnlyGallery) {
      setMissions([])
      setSelectedMissionId('')
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    fetchAdminMissions()
      .then(data => {
        if (cancelled) return
        const list = data.filter(m => (isAllTypes || m.type === type) && !m.slug.startsWith('ancre-'))
        setMissions(list)
        // Un seul pays : on l'ouvre directement ; plusieurs : "Tous les pays"
        if (list.length === 1) setSelectedMissionId(String(list[0].id))
        else setSelectedMissionId(list.length > 1 ? 'all' : '')
      })
      .catch(() => { if (!cancelled) setMissions([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [type, isAllTypes, isTypeOnlyGallery])

  // Mode "un seul pays" — charge la galerie de la mission choisie
  useEffect(() => {
    if (isAllTypes || isTypeOnlyGallery || !selectedMissionId || isAllCountries) {
      if (!isTypeOnlyGallery) setGalleryPhotos([])
      return
    }
    setLoadingGallery(true)
    setSaveMessage(null)
    fetchAdminMissionById(selectedMissionId)
      .then(mission => {
        const photos = (mission.media || [])
          .filter(m => m.file_type === 'image')
          .map(m => ({ file_url: m.file_url, label: m.label || '', label_en: m.label_en || '', force_display: m.force_display || false }))
        setGalleryPhotos(photos)
      })
      .catch(() => setGalleryPhotos([]))
      .finally(() => setLoadingGallery(false))
  }, [selectedMissionId, isAllTypes, isTypeOnlyGallery, isAllCountries])

  // Mode "galerie par type" (Groupe jeunes/Congé de solidarité) — charge dès que
  // le type change, pas d'étape "pays" à attendre
  useEffect(() => {
    if (!isTypeOnlyGallery) return
    setLoadingGallery(true)
    setSaveMessage(null)
    fetchAdminTypeGallery(type)
      .then(media => {
        const photos = media.map(m => ({ file_url: m.file_url, label: m.label || '', label_en: m.label_en || '', force_display: m.force_display || false }))
        setGalleryPhotos(photos)
      })
      .catch(() => setGalleryPhotos([]))
      .finally(() => setLoadingGallery(false))
  }, [type, isTypeOnlyGallery])

  // Vue combinée — galeries de toutes les missions chargées, plus, pour
  // "Tous les types", les galeries Groupe jeunes et Congé de solidarité
  useEffect(() => {
    if (!isCombinedView || loading) {
      setAllPhotos([])
      return
    }
    let cancelled = false
    setLoadingAll(true)

    const missionPhotos = Promise.all(missions.map(m => fetchAdminMissionById(m.id)))
      .then(fullMissions => fullMissions.flatMap(mission =>
        (mission.media || [])
          .filter(m => m.file_type === 'image')
          .map(m => toCombinedPhoto(m, {
            sourceKind: 'mission',
            missionId: mission.id,
            sourceLabel: isAllTypes ? `${typeLabel(mission.type)} · ${mission.country}` : mission.country,
          }))
      ))

    const typeGalleryPhotos = isAllTypes
      ? Promise.all(TYPE_ONLY_TYPES.map(t =>
          fetchAdminTypeGallery(t).then(media => media.map(m => toCombinedPhoto(m, {
            sourceKind: 'type',
            galleryType: t,
            sourceLabel: typeLabel(t),
          })))
        )).then(lists => lists.flat())
      : Promise.resolve([])

    Promise.all([missionPhotos, typeGalleryPhotos])
      .then(([fromMissions, fromTypes]) => { if (!cancelled) setAllPhotos([...fromMissions, ...fromTypes]) })
      .catch(() => { if (!cancelled) setAllPhotos([]) })
      .finally(() => { if (!cancelled) setLoadingAll(false) })
    return () => { cancelled = true }
  }, [isCombinedView, isAllTypes, loading, missions])

  // ── Enregistrement groupé (bouton) — branche selon le mode ──
  const handleSave = async () => {
    setSaving(true)
    setSaveMessage(null)
    try {
      const images = galleryPhotos.map(toApiImage)
      if (isTypeOnlyGallery) {
        await updateTypeGalleryMedia(type, images)
      } else {
        await updateMissionMedia(selectedMissionId, images)
      }
      setSaveMessage({ type: 'success', text: 'Galerie enregistrée.' })
    } catch (err) {
      setSaveMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  // ── Vue combinée — chaque action s'enregistre immédiatement, uniquement
  //    sur la galerie d'origine de la photo (mission ou galerie de type) ──
  const saveOneGallery = async (photo, updatedPhotos) => {
    const images = updatedPhotos.filter(p => sameSource(p, photo)).map(toApiImage)
    if (photo.sourceKind === 'type') {
      await updateTypeGalleryMedia(photo.galleryType, images)
    } else {
      await updateMissionMedia(photo.missionId, images)
    }
  }

  const handleToggleForceDisplay = async (photo) => {
    const updated = allPhotos.map(p =>
      p.file_url === photo.file_url ? { ...p, force_display: !p.force_display } : p
    )
    const previous = allPhotos
    setAllPhotos(updated)

    try {
      await saveOneGallery(photo, updated)
    } catch (err) {
      console.error('Erreur enregistrement photo :', err)
      setAllPhotos(previous) // l'écran reflète à nouveau ce qui est réellement enregistré
      setActionError(ADMIN_ERRORS.save)
    }
  }

  // Suppression en 2 temps : la croix ouvre la modale, la confirmation supprime
  const confirmDeletePhoto = async () => {
    const photo = photoToDelete
    setPhotoToDelete(null)

    const previous = allPhotos
    const updated = allPhotos.filter(p => p.file_url !== photo.file_url)
    setAllPhotos(updated)

    try {
      await saveOneGallery(photo, updated)
    } catch (err) {
      console.error('Erreur suppression photo :', err)
      setAllPhotos(previous)
      setActionError(ADMIN_ERRORS.delete)
    }
  }

  // Sélecteur « Domaine » : premier filtre de la ligne, quel que soit le domaine
  const domaineSelect = (
    <div className="flex flex-col gap-1">
      <label htmlFor="gallery-domaine" className="text-sm font-medium text-dash-text">Domaine</label>
      <select
        id="gallery-domaine"
        value={domaine}
        onChange={e => setDomaine(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
      >
        {DOMAINES.map(d => (
          <option key={d.value} value={d.value} disabled={d.disabled}>
            {d.label}{d.disabled ? ' (bientôt disponible)' : ''}
          </option>
        ))}
      </select>
    </div>
  )

  // ── Domaine Éducation : filtres (Domaine · Section) et photos par section dans un composant dédié ──
  if (!isMissions) {
    return (
      <div>
        <h1 className="font-heading font-bold text-2xl text-dash-title mb-4">Galeries photos</h1>
        <EducationGalleryEditor domaineSelect={domaineSelect} />
      </div>
    )
  }

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-4">Galeries photos</h1>

      {/* ── Filtres : Domaine · Type · Pays, sur une ligne ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

        {domaineSelect}

        {/* Type et pays : domaine Missions seulement */}
        {isMissions && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">Type de mission</label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
            >
              {TYPES.map(t => (
                <option key={t.value} value={t.value} disabled={t.disabled}>
                  {t.label}{t.disabled ? ' (bientôt disponible)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Sélecteur "Pays" seulement pour un type qui a des pays */}
        {isMissions && showCountrySelect && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">Pays</label>
            <select
              value={selectedMissionId}
              onChange={e => setSelectedMissionId(e.target.value)}
              disabled={loading || missions.length === 0}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
            >
              {(loading || missions.length === 0) && (
                <option value="">{loading ? 'Chargement...' : 'Aucun pays'}</option>
              )}
              {missions.length > 1 && <option value="all">Tous les pays</option>}
              {missions.map(m => (
                <option key={m.id} value={String(m.id)}>{m.country}</option>
              ))}
            </select>
          </div>
        )}

      </div>

      {/* ── Éditeur — "galerie par type" OU "un seul pays" (même composant) ── */}
      {isMissions && !isCombinedView && (isTypeOnlyGallery || selectedMissionId) && (
        <div className="flex flex-col gap-4">
          {loadingGallery ? (
            <p className="text-dash-legend text-sm italic">Chargement de la galerie...</p>
          ) : (
            <>
              <AdminFileUpload
                value={galleryPhotos}
                onChange={setGalleryPhotos}
                accept="image/*"
                maxFiles={30}
                imageType="gallery"
                showLabel={true}
                showLabelEn={true}
                showForceDisplay={true}
                layout="grid"
                gridCols="md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" // 2 colonnes dès 768px, 3 dès 1024px, 4 dès 1440px
                allowReorder={false}
                helperText="Formats : JPG, JPEG, PNG, WEBP, AVIF, SVG. Cochez « Toujours afficher » pour qu’une photo reste visible sur le site. Sinon, les 10 photos les plus récentes sont affichées automatiquement."
              />
              {saveMessage && (
                <p className={`text-sm ${saveMessage.type === 'error' ? 'text-dash-danger' : 'text-dash-success'}`}>
                  {saveMessage.text}
                </p>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="self-start px-6 py-2 text-sm font-medium bg-dash-editorial text-white rounded-lg hover:bg-dash-editorial/90 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Enregistrement...' : 'Enregistrer la galerie'}
              </button>
            </>
          )}
        </div>
      )}

      {/* ── Vue combinée — consultation/gestion, pas d'upload ── */}
      {isMissions && isCombinedView && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-dash-legend italic">
            {isAllTypes
              ? "Les photos de tous les types de mission sont affichées ici. Pour ajouter une photo, sélectionnez d'abord un type de mission (et un pays s'il y en a)."
              : "Les photos de tous les pays sont affichées ici. Pour ajouter une photo, sélectionnez d'abord un pays."}
          </p>
          {loading || loadingAll ? (
            <p className="text-dash-legend text-sm italic">Chargement...</p>
          ) : allPhotos.length === 0 ? (
            <p className="text-dash-legend text-sm italic">Aucune photo pour le moment.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
              {allPhotos.map((photo) => (
                <div key={photo.file_url} className="flex flex-col gap-2 border border-gray-200 rounded-lg p-3">
                  <img src={photo.file_url} alt="" className="w-full h-32 object-cover rounded" />
                  <span className="text-sm text-dash-text truncate">{photo.label || 'Sans légende'}</span>
                  <span className="self-start text-xs px-2 py-0.5 rounded-full bg-dash-editorial/10 text-dash-editorial">
                    {photo.sourceLabel}
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs text-dash-legend cursor-pointer">
                      <input
                        type="checkbox"
                        checked={photo.force_display}
                        onChange={() => handleToggleForceDisplay(photo)}
                        className="w-4 h-4 accent-dash-success"
                      />
                      Toujours afficher
                    </label>
                    <button
                      onClick={() => setPhotoToDelete(photo)}
                      aria-label="Supprimer cette photo"
                      className="text-gray-300 hover:text-dash-danger text-xl shrink-0"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {photoToDelete && (
        <ConfirmModal
          title="Supprimer la photo"
          message={
            <ConfirmMessage
              intro="Supprimer la photo de la galerie"
              name={photoToDelete.sourceLabel}
              sentences={['La photo sera supprimée.']}
              irreversible
            />
          }
          confirmLabel="Supprimer"
          onConfirm={confirmDeletePhoto}
          onCancel={() => setPhotoToDelete(null)}
        />
      )}

      {actionError && (
        <ErrorModal message={actionError} onClose={() => setActionError(null)} />
      )}
    </div>
  )
}

export default GaleriePage
