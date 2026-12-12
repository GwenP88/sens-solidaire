// AdminFileUpload.jsx
// Composant réutilisable — upload de fichiers pour le dashboard admin
// Chaque fichier est uploadé immédiatement à la sélection ou au glisser-déposer (feedback rapide)
// Props :
//   value           : tableau [{ file_url, label, force_display?, original_name? }]
//                     — état actuel (contrôlé par le parent)
//   onChange        : (nouveauTableau) => void — appelé à chaque ajout/suppression/réorganisation
//   accept          : types de fichiers acceptés (ex: "image/*" ou "application/pdf")
//   maxFiles        : nombre maximum de fichiers (défaut : 10)
//   showLabel       : true = affiche un champ légende/alt sous chaque fichier (défaut : true)
//   showLabelEn     : true = ajoute la légende anglaise (label_en) sous la légende française, en grille seulement (tâche 135, défaut : false)
//   helperText      : texte d'aide affiché sous la zone d'upload
//   imageType       : 'hero' | 'gallery' | 'card' | 'avatar' — tiers Sharp (voir storageService.js)
//   showForceDisplay: true = affiche une case "Toujours afficher" par fichier (défaut : false)
//   layout          : 'list' (défaut, une ligne par fichier) | 'grid' (grille 3 colonnes)
//   gridCols        : colonnes de la grille en layout 'grid' (défaut : 3 dès 768px ; la Galerie : 2 / 3 / 4 colonnes à 768 / 1024 / 1440px)
//   allowReorder    : true = affiche les flèches ▲▼ (défaut : true — désactivé pour la galerie,
//                     dont l'ordre d'affichage public est automatique, pas manuel)

import { useState, useEffect } from 'react'
import { IconChevronDown, IconChevronUp } from '../../utils/icons'
import { uploadAdminFile } from '../../services/api'
import { matchesAccept } from '../../utils/fileAccept'

function AdminFileUpload({
  value = [],
  onChange,
  accept = 'image/*',
  maxFiles = 10,
  showLabel = true,
  showLabelEn = false,
  helperText,
  imageType,
  showForceDisplay = false,
  showHeroSelector = false,
  layout = 'list',
  gridCols = 'md:grid-cols-3',
  allowReorder = true,
  error,
}) {

  // Suivi des uploads en cours — évite de bloquer toute l'UI pendant l'envoi
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  // Un fichier est-il en train d'être glissé au-dessus de la zone ?
  const [dragging, setDragging] = useState(false)

  // Fichier lâché à côté de la zone : sans ce garde-fou, le navigateur ouvre
  // le fichier à la place de la page et tout ce qui était saisi est perdu.
  // Seuls les glisser de fichiers sont bloqués (le glisser de texte reste possible).
  useEffect(() => {
    const blockFileDrop = (e) => {
      if (e.dataTransfer?.types?.includes('Files')) e.preventDefault()
    }
    window.addEventListener('dragover', blockFileDrop)
    window.addEventListener('drop', blockFileDrop)
    return () => {
      window.removeEventListener('dragover', blockFileDrop)
      window.removeEventListener('drop', blockFileDrop)
    }
  }, [])

  // ── Envoi des fichiers choisis (sélection ou glisser-déposer) ──
  const uploadFiles = async (files) => {
    if (files.length === 0 || uploading) return

    // Un fichier déposé n'est pas filtré par le navigateur : on vérifie son type
    const accepted = files.filter(file => matchesAccept(file, accept))
    const refused = files.length - accepted.length

    // Respecte la limite maxFiles (compte les fichiers déjà présents)
    const remainingSlots = maxFiles - value.length
    const filesToUpload = accepted.slice(0, remainingSlots)
    const overLimit = accepted.length - filesToUpload.length

    const warnings = []
    if (refused > 0) warnings.push(refused === 1 ? "1 fichier n'est pas d'un type accepté ici." : `${refused} fichiers ne sont pas d'un type accepté ici.`)
    if (overLimit > 0) warnings.push(`${overLimit} fichier${overLimit > 1 ? 's' : ''} non ajouté${overLimit > 1 ? 's' : ''} : ${maxFiles} au maximum.`)
    setUploadError(warnings.length ? warnings.join(' ') : null)
    if (filesToUpload.length === 0) return

    setUploading(true)

    try {
      // Upload séquentiel — plus simple à débugger qu'en parallèle, et évite
      // de saturer le serveur si la cliente sélectionne plusieurs photos d'un coup
      const newItems = []
      for (const file of filesToUpload) {
        const result = await uploadAdminFile(file, '', imageType)
        newItems.push({ file_url: result.url, label: '', original_name: file.name })
      }
      onChange([...value, ...newItems])
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
    }
  }

  // ── Sélection par la fenêtre du navigateur ──
  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files)
    e.target.value = '' // permet de resélectionner le même fichier si besoin
    await uploadFiles(files)
  }

  // ── Glisser-déposer sur la zone ──
  const handleDragOver = (e) => {
    e.preventDefault()
    if (!uploading) setDragging(true)
  }
  const handleDragLeave = (e) => {
    // Ignore le passage d'un élément intérieur à un autre (le texte de la zone)
    if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false)
  }
  const handleDrop = async (e) => {
    e.preventDefault()
    setDragging(false)
    await uploadFiles(Array.from(e.dataTransfer.files))
  }

  // ── Suppression d'un fichier ──
  const handleRemove = (index) => {
    onChange(value.filter((_, i) => i !== index))
  }

  // ── Modification de la légende d'un fichier (field : 'label' ou 'label_en') ──
  const handleLabelChange = (index, newLabel, field = 'label') => {
    const updated = [...value]
    updated[index] = { ...updated[index], [field]: newLabel }
    onChange(updated)
  }

  // ── Bascule "forcer l'affichage" d'un fichier (galerie uniquement) ──
  const handleForceDisplayChange = (index) => {
    const updated = [...value]
    updated[index] = { ...updated[index], force_display: !updated[index].force_display }
    onChange(updated)
  }

  // ── Sélectionne LA photo hero (radio — une seule à la fois) ──
  const handleSetHero = (index) => {
    const updated = value.map((item, i) => ({ ...item, is_hero: i === index }))
    onChange(updated)
  }

  // ── Réordonnancement — déplace un fichier vers le haut ou le bas ──
  const handleMove = (index, direction) => {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= value.length) return
    const updated = [...value]
    ;[updated[index], updated[newIndex]] = [updated[newIndex], updated[index]]
    onChange(updated)
  }

  const isImage = accept.startsWith('image')

  return (
    <div className="flex flex-col gap-3">

      {/* ── Liste des fichiers déjà uploadés ── */}
      <div className={layout === 'grid' ? `grid grid-cols-1 ${gridCols} gap-4` : 'flex flex-col gap-3'}>
        {value.map((item, i) => (
          <div
            key={i}
            className={
              layout === 'grid'
                ? 'flex flex-col gap-2 border border-gray-200 rounded-lg p-3'
                : 'flex items-center gap-3 border border-gray-200 rounded-lg p-2'
            }
          >
            {/* Aperçu — miniature pour une image, icône pour un PDF */}
            {isImage ? (
              <img
                src={item.file_url}
                alt=""
                className={layout === 'grid' ? 'w-full h-32 object-cover rounded' : 'w-14 h-10 object-cover rounded shrink-0'}
              />
            ) : (
              <span
                className={
                  layout === 'grid'
                    ? 'w-full h-32 flex items-center justify-center bg-gray-100 rounded text-xs text-dash-legend'
                    : 'w-14 h-10 flex items-center justify-center bg-gray-100 rounded shrink-0 text-xs text-dash-legend'
                }
              >
                PDF
              </span>
            )}

            {/* Champ légende/alt — optionnel selon showLabel, textarea en grille pour plus de place */}
            {showLabel ? (
              layout === 'grid' ? (
                <>
                  <textarea
                    value={item.label || ''}
                    onChange={e => handleLabelChange(i, e.target.value)}
                    placeholder="Légende / texte alternatif"
                    aria-label={showLabelEn ? 'Légende / texte alternatif (français)' : undefined}
                    rows={2}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-dash-text resize-none focus:outline-none focus:ring-2 focus:ring-dash-action/30"
                  />
                  {showLabelEn && (
                    <textarea
                      value={item.label_en || ''}
                      onChange={e => handleLabelChange(i, e.target.value, 'label_en')}
                      placeholder="Légende en anglais (facultatif)"
                      aria-label="Légende / texte alternatif (anglais)"
                      rows={2}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-dash-text resize-none bg-dash-editorial/5 focus:outline-none focus:ring-2 focus:ring-dash-action/30"
                    />
                  )}
                </>
              ) : (
                <input
                  type="text"
                  value={item.label || ''}
                  onChange={e => handleLabelChange(i, e.target.value)}
                  placeholder={isImage ? "Légende / texte alternatif" : "Nom du document"}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-dash-text flex-1 focus:outline-none focus:ring-2 focus:ring-dash-action/30"
                />
              )
            ) : (
              <span className="flex-1 text-sm text-dash-legend truncate">
                {item.original_name || 'Fichier déjà importé'}
              </span>
            )}

            {/* Case "forcer l'affichage" + réordonnancement + suppression —
                regroupés dans un conteneur qui s'adapte à la mise en page :
                'contents' en mode liste (n'affecte pas l'alignement existant),
                flex justify-between en mode grille (case à gauche, croix à droite) */}
            <div className={layout === 'grid' ? 'flex items-center justify-between' : 'contents'}>

              {showHeroSelector && (
                <label className="flex items-center gap-1.5 text-xs text-dash-legend shrink-0 cursor-pointer">
                  <input
                    type="radio"
                    name="hero-selector"
                    checked={item.is_hero || false}
                    onChange={() => handleSetHero(i)}
                    className="w-4 h-4 accent-dash-action"
                  />
                  Photo principale
                </label>
              )}

              {showForceDisplay && (
                <label className="flex items-center gap-1.5 text-xs text-dash-legend shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.force_display || false}
                    onChange={() => handleForceDisplayChange(i)}
                    className="w-4 h-4 accent-dash-success"
                  />
                  Toujours afficher
                </label>
              )}

              {allowReorder && maxFiles > 1 && (
                <div className="flex flex-col shrink-0">
                  <button type="button" onClick={() => handleMove(i, -1)} disabled={i === 0}
                    className="text-gray-300 hover:text-dash-action disabled:opacity-20 leading-none">
                    <IconChevronUp size={14} />
                  </button>
                  <button type="button" onClick={() => handleMove(i, 1)} disabled={i === value.length - 1}
                    className="text-gray-300 hover:text-dash-action disabled:opacity-20 leading-none">
                    <IconChevronDown size={14} />
                  </button>
                </div>
              )}

              <button type="button" onClick={() => handleRemove(i)}
                className="text-gray-300 hover:text-dash-danger text-xl shrink-0 transition-colors">×</button>
            </div>
          </div>
        ))}
      </div>

      {/* ── Zone de sélection ── */}
      {value.length < maxFiles && (
        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`text-sm text-dash-action hover:text-dash-action/70 border border-dashed rounded-lg px-4 py-2 transition-colors cursor-pointer text-center ${
            dragging ? 'border-dash-action bg-dash-action/10' : error ? 'border-red-400' : 'border-dash-action/30'
          }`}
        >
          {uploading
            ? 'Envoi en cours...'
            : dragging
              ? 'Déposez vos fichiers ici'
              : <>+ Ajouter un fichier <span className="hidden md:inline text-dash-legend">ou glissez-le ici</span></>}
          <input
            type="file"
            accept={accept}
            multiple={maxFiles > 1}
            onChange={handleFileSelect}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}

      {helperText && <span className="text-xs text-dash-legend">{helperText}</span>}
      {uploadError && <span className="text-xs text-dash-danger">{uploadError}</span>}

    </div>
  )
}

export default AdminFileUpload