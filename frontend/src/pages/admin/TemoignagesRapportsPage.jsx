// ════════════════════════════════════════════════════════════════
// pages/admin/TemoignagesRapportsPage.jsx
// Page dashboard "Témoignages & rapports de mission"
// ════════════════════════════════════════════════════════════════

import { useState, useEffect, useMemo, useRef } from 'react'
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus'
import {
  fetchAdminMissions,
  fetchAdminTestimonials, approveTestimonial, rejectTestimonial, hardDeleteTestimonial, updateTestimonial,
  fetchAdminMissionReports, toggleMissionReportActive, hardDeleteMissionReport,
} from '../../services/api'
import AnchorNav from '../../components/navigation/AnchorNav'
import ConfirmModal from '../../components/admin/ConfirmModal'
import PauseConfirmModal from '../../components/admin/PauseConfirmModal'
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal'
import ErrorModal from '../../components/admin/ErrorModal'
import { ADMIN_ERRORS } from '../../utils/adminErrors'
import ConfirmMessage from '../../components/admin/ConfirmMessage'
import TestimonialEditModal from '../../components/admin/TestimonialEditModal'
import MissionReportEditModal from '../../components/admin/MissionReportEditModal'
import AdminTestimonialCard from '../../components/admin/AdminTestimonialCard'
import MissionReportsSection from '../../components/admin/MissionReportsSection'
import TemoignagesRapportsFilters from '../../components/admin/TemoignagesRapportsFilters'
import { buildCountryOptions } from '../../utils/filters'

const ANCHOR_SECTIONS = [
  { label: 'Témoignages', id: 'temoignages' },
  { label: 'Rapports de mission', id: 'rapports' },
]

const PAGE_SIZE = 10

function TemoignagesRapportsPage() {
  // ── Filtres partagés — vue / statut / type / pays ────────────────────────
  const [vueFilter, setVueFilter] = useState('')       // '' | 'temoignages' | 'rapports'
  const [actionError, setActionError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('') // pertinent uniquement pour les témoignages
  const [typeFilter, setTypeFilter] = useState('')
  const [countryFilter, setCountryFilter] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)

  const showTemoignages = !vueFilter || vueFilter === 'temoignages'
  const showRapports = !vueFilter || vueFilter === 'rapports'

  // ── Témoignages ───────────────────────────────────────────────────────
  const [testimonials, setTestimonials] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [pendingTestimonials, setPendingTestimonials] = useState([])
  const [editingTestimonial, setEditingTestimonial] = useState(null)
  const [creatingTestimonial, setCreatingTestimonial] = useState(false)
  const [testimonialToDelete, setTestimonialToDelete] = useState(null)
  const [statusChangeTarget, setStatusChangeTarget] = useState(null)

  // ── Rapports de mission ──────────────────────────────────────────────
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [editingReport, setEditingReport] = useState(null) // null = création
  const [reportToTogglePause, setReportToTogglePause] = useState(null)
  const [reportToHardDelete, setReportToHardDelete] = useState(null)

  // ── Pays du filtre — dérivés des missions (le serveur filtre sur mission.country) + des rapports (tâche 170)
  const [missionCountries, setMissionCountries] = useState([])

  // silent = rechargement en arrière-plan (retour sur l'onglet, vérification
  // périodique) : pas de « Chargement... », la liste ne saute pas
  const load = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    try {
      const { testimonials, total } = await fetchAdminTestimonials({
        status: statusFilter || undefined,
        type: typeFilter || undefined,
        country: countryFilter || undefined,
        limit,
      })
      setTestimonials(testimonials)
      setTotal(total)
    } catch (err) {
      console.error('Erreur chargement témoignages :', err)
    } finally {
      setLoading(false)
    }
  }

  const loadPending = async () => {
    try {
      const { testimonials } = await fetchAdminTestimonials({ status: 'pending', limit: 100 })
      setPendingTestimonials(testimonials)
    } catch (err) {
      console.error('Erreur chargement témoignages en attente :', err)
    }
  }

  const loadReports = async () => {
    try {
      setReports(await fetchAdminMissionReports())
    } catch (err) {
      console.error('Erreur chargement rapports :', err)
    } finally {
      setReportsLoading(false)
    }
  }

  useEffect(() => {
    load()
    loadPending()
  }, [statusFilter, typeFilter, countryFilter, limit])

  // ── Nouveaux témoignages sans F5 : rechargement silencieux au retour sur
  // l'onglet + vérification toutes les 60 s tant que l'onglet est visible
  const refreshKey = useRefreshOnFocus()
  // Ref mis à jour dans un effet (pas pendant le rendu — règle react-hooks/refs) :
  // déclaré avant les effets qui l'utilisent, il est donc toujours à jour pour eux
  const silentRefresh = useRef(null)
  useEffect(() => {
    silentRefresh.current = () => { load({ silent: true }); loadPending() }
  })

  useEffect(() => {
    if (refreshKey > 0) silentRefresh.current()
  }, [refreshKey])

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') silentRefresh.current()
    }, 60000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    loadReports()
    fetchAdminMissions()
      .then(missions => setMissionCountries(missions.map(m => m.country)))
      .catch(err => console.error('Erreur chargement pays des missions :', err))
  }, [])

  const countryOptions = useMemo(
    () => buildCountryOptions([...missionCountries, ...reports.map(r => r.destination)]),
    [missionCountries, reports]
  )

  // Rapports — pas de filtre côté API, on filtre ici (type/pays partagés avec les témoignages)
  const filteredReports = reports.filter(r => {
    if (typeFilter && r.type !== typeFilter) return false
    if (countryFilter && r.destination?.toLowerCase() !== countryFilter.toLowerCase()) return false
    return true
  })

  // Revenir à la 1ère page quand un filtre change
  const handleFilterChange = (setter) => (e) => {
    setLimit(PAGE_SIZE)
    setter(e.target.value)
  }

  const handleVueChange = (e) => {
    const value = e.target.value
    setVueFilter(value)
    setLimit(PAGE_SIZE)
    if (value !== 'temoignages') setStatusFilter('') // le filtre statut ne s'applique qu'aux témoignages
  }

  const confirmStatusChange = async () => {
    const { testimonial, newStatus } = statusChangeTarget
    try {
      if (newStatus === 'approved') {
        await approveTestimonial(testimonial.id)
      } else {
        await rejectTestimonial(testimonial.id)
      }
      await load()
      await loadPending()
    } catch (err) {
      console.error('Erreur dashboard (toggle) :', err)
      setActionError(ADMIN_ERRORS.toggle)
    } finally {
      setStatusChangeTarget(null)
    }
  }

  const handleToggleHomepage = async (t) => {
    try {
      const show_homepage = !t.show_homepage
      await updateTestimonial(t.id, { show_homepage })
      // Mise à jour locale des 2 listes (à modérer + principale) : pas de rechargement,
      // sinon « Chargement... » remplace la liste et l'écran saute
      const patch = list => list.map(x => (x.id === t.id ? { ...x, show_homepage } : x))
      setTestimonials(patch)
      setPendingTestimonials(patch)
    } catch (err) {
      console.error('Erreur dashboard (update) :', err)
      setActionError(ADMIN_ERRORS.update)
    }
  }

  const confirmDelete = async () => {
    try {
      await hardDeleteTestimonial(testimonialToDelete.id)
      await load()
      await loadPending()
    } catch (err) {
      console.error('Erreur dashboard (delete) :', err)
      setActionError(ADMIN_ERRORS.delete)
    } finally {
      setTestimonialToDelete(null)
    }
  }

  const confirmReportTogglePause = async () => {
    try {
      await toggleMissionReportActive(reportToTogglePause.id, !reportToTogglePause.is_active)
      await loadReports()
    } catch (err) {
      console.error('Erreur dashboard (toggle) :', err)
      setActionError(ADMIN_ERRORS.toggle)
    } finally {
      setReportToTogglePause(null)
    }
  }

  const confirmReportHardDelete = async () => {
    try {
      await hardDeleteMissionReport(reportToHardDelete.id)
      await loadReports()
    } catch (err) {
      console.error('Erreur dashboard (delete) :', err)
      setActionError(ADMIN_ERRORS.delete)
    } finally {
      setReportToHardDelete(null)
    }
  }

  // Carte d'un témoignage — mêmes actions dans « À modérer » et dans la liste principale
  const renderTestimonialCard = (t) => (
    <AdminTestimonialCard
      key={t.id}
      testimonial={t}
      onEdit={setEditingTestimonial}
      onStatusChange={(testimonial, newStatus) => setStatusChangeTarget({ testimonial, newStatus })}
      onToggleHomepage={handleToggleHomepage}
      onDelete={setTestimonialToDelete}
    />
  )

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-6">Témoignages & rapports de mission</h1>

      <AnchorNav sections={ANCHOR_SECTIONS} variant="dashboard" />

      {/* ── Filtres partagés ── */}
      <TemoignagesRapportsFilters
        vueFilter={vueFilter}
        statusFilter={statusFilter}
        typeFilter={typeFilter}
        countryFilter={countryFilter}
        countryOptions={countryOptions}
        onVueChange={handleVueChange}
        onStatusChange={handleFilterChange(setStatusFilter)}
        onTypeChange={handleFilterChange(setTypeFilter)}
        onCountryChange={handleFilterChange(setCountryFilter)}
      />

      {/* ── Section Témoignages ── */}
      {pendingTestimonials.length > 0 && (
        <div className="mb-6 p-4 bg-dash-warning/5 border border-dash-warning/30 rounded-lg">
          <h3 className="text-sm font-semibold text-dash-warning mb-3">
            À modérer ({pendingTestimonials.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingTestimonials.map(t => renderTestimonialCard(t))}
          </div>
        </div>
      )}

      {showTemoignages && (
        <section id="temoignages" className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="font-heading font-semibold text-lg text-dash-title">Témoignages</h2>
            <button
              onClick={() => setCreatingTestimonial(true)}
              className="px-4 py-2 bg-dash-action text-white text-sm rounded-lg hover:bg-dash-action/90 transition-colors"
            >
              + Ajouter un témoignage
            </button>
          </div>

          {loading ? (
            <p className="text-dash-legend text-sm italic">Chargement...</p>
          ) : testimonials.length === 0 ? (
            <p className="text-dash-legend text-sm py-8 text-center">Aucun témoignage pour ces critères.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {testimonials.map(t => renderTestimonialCard(t))}
              </div>

              {testimonials.length < total && (
                <button
                  onClick={() => setLimit(prev => prev + PAGE_SIZE)}
                  className="mt-4 w-full py-2 text-sm text-dash-action border border-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
                >
                  Afficher plus ({testimonials.length}/{total})
                </button>
              )}
            </>
          )}
        </section>
      )}

      {/* ── Section Rapports de mission ── */}
      {showRapports && (
        <MissionReportsSection
          reports={filteredReports}
          loading={reportsLoading}
          onAdd={() => { setEditingReport(null); setReportModalOpen(true) }}
          onEdit={r => { setEditingReport(r); setReportModalOpen(true) }}
          onTogglePause={setReportToTogglePause}
          onDelete={setReportToHardDelete}
        />
      )}

      {/* ── Modales ── */}

      {editingTestimonial && (
        <TestimonialEditModal
          testimonial={editingTestimonial}
          onClose={() => setEditingTestimonial(null)}
          onSaved={() => { setEditingTestimonial(null); load(); loadPending() }}
        />
      )}

      {creatingTestimonial && (
        <TestimonialEditModal
          testimonial={null}
          onClose={() => setCreatingTestimonial(false)}
          onSaved={() => { setCreatingTestimonial(false); load(); loadPending() }}
        />
      )}

      {testimonialToDelete && (
        <DeleteConfirmModal
          entity="temoignage"
          name={testimonialToDelete.author_name}
          onConfirm={confirmDelete}
          onCancel={() => setTestimonialToDelete(null)}
        />
      )}

      {statusChangeTarget && (
        <ConfirmModal
          variant={statusChangeTarget.newStatus === 'approved' ? 'success' : 'warning'}
          title={statusChangeTarget.newStatus === 'approved' ? 'Approuver ce témoignage' : 'Refuser ce témoignage'}
          message={
            <ConfirmMessage
              intro={`${statusChangeTarget.newStatus === 'approved' ? 'Approuver' : 'Refuser'} le témoignage de`}
              name={statusChangeTarget.testimonial.author_name}
              sentences={[statusChangeTarget.newStatus === 'approved'
                ? 'Le témoignage sera visible sur le site.'
                : "Le témoignage ne sera plus visible sur le site, et sera retiré de l'accueil s'il y était mis en avant."]}
            />
          }
          confirmLabel={statusChangeTarget.newStatus === 'approved' ? 'Approuver' : 'Refuser'}
          onConfirm={confirmStatusChange}
          onCancel={() => setStatusChangeTarget(null)}
        />
      )}

      {reportModalOpen && (
        <MissionReportEditModal
          report={editingReport}
          onClose={() => setReportModalOpen(false)}
          onSaved={() => { setReportModalOpen(false); loadReports() }}
        />
      )}

      {reportToTogglePause && (
        <PauseConfirmModal
          item={reportToTogglePause}
          entity="rapportMission"
          name={reportToTogglePause.auteur}
          onConfirm={confirmReportTogglePause}
          onCancel={() => setReportToTogglePause(null)}
        />
      )}

      {reportToHardDelete && (
        <DeleteConfirmModal
          entity="rapportMission"
          name={reportToHardDelete.auteur}
          onConfirm={confirmReportHardDelete}
          onCancel={() => setReportToHardDelete(null)}
        />
      )}


      {actionError && (
        <ErrorModal message={actionError} onClose={() => setActionError(null)} />
      )}
    </div>
  )
}

export default TemoignagesRapportsPage