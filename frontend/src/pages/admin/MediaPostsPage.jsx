// ════════════════════════════════════════════════════════════════
// pages/admin/MediaPostsPage.jsx
// Liste et gestion des publications « Médias & actualités » : du plus récent au plus ancien,
// filtres par type (thème) et année ; tableau dès 768px, une carte par publication sur téléphone
// ════════════════════════════════════════════════════════════════

import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAdminMediaPosts, toggleMediaPostActive, hardDeleteMediaPost } from '../../services/api'
import DashboardTable from '../../components/admin/DashboardTable'
import MediaPostMobileCard from '../../components/admin/MediaPostMobileCard'
import PauseConfirmModal from '../../components/admin/PauseConfirmModal'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import ErrorModal from '../../components/admin/ErrorModal'
import { ADMIN_ERRORS } from '../../utils/adminErrors'
import RattachementBadge from '../../components/admin/RattachementBadge'
import { ENGLISH_VERSION_COLUMN } from '../../components/admin/englishVersionColumn'
import { formatMonthYear } from '../../utils/dates'


const COLUMNS = [
  { key: 'title', label: 'Titre' },
  { key: 'theme', label: 'Thème', hideOnMobile: true },
  { key: 'date', label: 'Date', render: (row) => formatMonthYear(row.date) },
  {
    key: 'external_url',
    label: 'Bouton sur la carte',
    hideOnMobile: true,
    // Même règle que sur le site : lien/fichier → « Consulter », sinon « Lire la suite »
    render: (row) => row.external_url ? 'Consulter (lien ou fichier)' : 'Lire la suite (article)',
  },
  {
    key: 'rattachement',
    label: 'Pays concerné',
    hideOnMobile: true,
    render: (row) => <RattachementBadge value={row.rattachement} />,
  },
  ENGLISH_VERSION_COLUMN,
  {
    key: 'show_homepage',
    label: 'Accueil',
    hideOnMobile: true,
    render: (row) => row.show_homepage ? 'Oui' : <span className="text-dash-legend">—</span>,
  },
  {
    key: 'is_active',
    label: 'Statut',
    render: (row) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
        row.is_active
          ? 'bg-dash-success/10 text-dash-success'
          : 'bg-dash-warning/10 text-dash-warning'
      }`}>
        {row.is_active ? 'Actif' : 'Inactif'}
      </span>
    ),
  },
]

const selectClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-dash-action/30'
const yearOf = (post) => new Date(post.date).getFullYear()

function MediaPostsPage() {
  const navigate = useNavigate()

  const [posts, setPosts] = useState([])
  const [actionError, setActionError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [postToHardDelete, setPostToHardDelete] = useState(null)
  const [postToTogglePause, setPostToTogglePause] = useState(null)
  const [theme, setTheme] = useState('') // '' = tous les types
  const [annee, setAnnee] = useState('') // '' = toutes les années

  // Choix des filtres déduits des publications existantes (jamais de liste figée)
  const themes = useMemo(() => [...new Set(posts.map(p => p.theme))].sort((a, b) => a.localeCompare(b, 'fr')), [posts])
  const annees = useMemo(() => [...new Set(posts.map(yearOf))].sort((a, b) => b - a), [posts])

  // Du plus récent au plus ancien, puis filtres
  const visiblePosts = useMemo(() => posts
    .filter(p => !theme || p.theme === theme)
    .filter(p => !annee || yearOf(p) === Number(annee))
    .sort((a, b) => new Date(b.date) - new Date(a.date)), [posts, theme, annee])

  const load = async () => {
    try {
      const data = await fetchAdminMediaPosts()
      setPosts(data)
    } catch (err) {
      console.error('Erreur chargement publications :', err)
      setError('Impossible de charger les publications. Rechargez la page ou réessayez plus tard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleCreate = () => navigate('/admin/medias/new')
  const handleEdit = (post) => navigate(`/admin/medias/${post.id}/edit`)

  const confirmTogglePause = async () => {
    try {
      await toggleMediaPostActive(postToTogglePause.id, !postToTogglePause.is_active)
      await load()
    } catch (err) {
      console.error('Erreur changement statut :', err)
      setActionError(ADMIN_ERRORS.toggle)
    } finally {
      setPostToTogglePause(null)
    }
  }

  const confirmHardDelete = async () => {
    try {
      await hardDeleteMediaPost(postToHardDelete.id)
      await load()
    } catch (err) {
      console.error('Erreur suppression définitive :', err)
      setActionError(ADMIN_ERRORS.delete)
    } finally {
      setPostToHardDelete(null)
    }
  }

  if (loading) return <p className="text-dash-legend text-sm italic">Chargement...</p>
  if (error)   return <p className="text-dash-danger text-sm">{error}</p>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="font-heading font-bold text-2xl text-dash-title">Médias & actualités</h1>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-dash-action text-white text-sm rounded-lg hover:bg-dash-action/90 transition-colors"
        >
          + Ajouter une publication
        </button>
      </div>

      {/* ── Filtres : type de publication et année ── */}
      <div className="grid grid-cols-2 md:flex gap-3 mb-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-dash-text md:w-60">
          Type de publication
          <select value={theme} onChange={e => setTheme(e.target.value)} className={selectClass}>
            <option value="">Tous les types</option>
            {themes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-dash-text md:w-40">
          Année
          <select value={annee} onChange={e => setAnnee(e.target.value)} className={selectClass}>
            <option value="">Toutes les années</option>
            {annees.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
      </div>

      <p className="text-xs text-dash-legend mb-3" role="status">
        {visiblePosts.length} publication{visiblePosts.length > 1 ? 's' : ''}
      </p>

      {visiblePosts.length === 0 ? (
        <p className="text-dash-legend text-sm italic">Aucune publication ne correspond à ces filtres.</p>
      ) : (
        <>
          {/* Ordinateur et tablette : tableau */}
          <div className="hidden md:block">
            <DashboardTable
              columns={COLUMNS}
              data={visiblePosts}
              onEdit={handleEdit}
              onDelete={(post) => setPostToTogglePause(post)}
              onHardDelete={(post) => setPostToHardDelete(post)}
            />
          </div>

          {/* Téléphone : une carte par publication */}
          <div className="md:hidden flex flex-col gap-3">
            {visiblePosts.map(post => (
              <MediaPostMobileCard
                key={post.id}
                post={post}
                onEdit={handleEdit}
                onTogglePause={setPostToTogglePause}
                onHardDelete={setPostToHardDelete}
              />
            ))}
          </div>
        </>
      )}

      {postToHardDelete && (
        <DeleteConfirmModal
          entity="publication"
          name={postToHardDelete.title}
          onConfirm={confirmHardDelete}
          onCancel={() => setPostToHardDelete(null)}
        />
      )}

      {postToTogglePause && (
        <PauseConfirmModal
          item={postToTogglePause}
          entity="publication"
          name={postToTogglePause.title}
          onConfirm={confirmTogglePause}
          onCancel={() => setPostToTogglePause(null)}
        />
      )}

      {actionError && (
        <ErrorModal message={actionError} onClose={() => setActionError(null)} />
      )}
    </div>
  )
}

export default MediaPostsPage