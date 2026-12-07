// ════════════════════════════════════════════════════════════════
// pages/admin/TemoignagesRapportsPage.jsx
// Page dashboard "Témoignages & rapports de mission"
// ════════════════════════════════════════════════════════════════

import { useState, useEffect, useMemo, useRef } from 'react'
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus'
import { IconDelete, IconEdit, IconPause, IconPublish } from '../../utils/icons'
import {
  fetchAdminMissions,
  fetchAdminTestimonials, approveTestimonial, rejectTestimonial, hardDeleteTestimonial, updateTestimonial,
  fetchAdminMissionReports, toggleMissionReportActive, hardDeleteMissionReport,
} from '../../services/api'
import AnchorNav from '../../components/navigation/AnchorNav'
import ConfirmModal from '../../components/admin/ConfirmModal'
import ErrorModal from '../../components/admin/ErrorModal'
import { ADMIN_ERRORS } from '../../utils/adminErrors'
import TestimonialEditModal from '../../components/admin/TestimonialEditModal'
import MissionReportEditModal from '../../components/admin/MissionReportEditModal'
import { FILTERS_MISSION_TYPE, buildCountryOptions } from '../../utils/filters'

const ANCHOR_SECTIONS = [
  { label: 'Témoignages', id: 'temoignages' },
  { label: 'Rapports de mission', id: 'rapports' },
]

const STATUS_LABELS = {
  pending: 'En attente',
  approved: 'Approuvé',
  rejected: 'Refusé',
}

const STATUS_STYLES = {
  pending: 'bg-dash-warning/10 text-dash-warning',
  approved: 'bg-dash-success/10 text-dash-success',
  rejected: 'bg-dash-danger/10 text-dash-danger',
}

const REPORT_TYPE_LABELS = {
  individuel: 'Volontariat individuel',
  service_civique: 'Service civique',
  groupe_jeunes: 'Groupe jeunes',
  conge_solidaire: 'Congé solidaire',
}

const MONTHS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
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

  const renderTestimonialCard = (t) => (
    <div key={t.id} className="border border-gray-200 rounded-lg p-4 flex flex-col gap-2 bg-white">

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {t.avatar_url && (
            <img src={t.avatar_url} alt={t.author_name} className="w-8 h-8 rounded-full object-cover" />
          )}
          <span className="text-sm font-medium text-dash-text">{t.author_name}</span>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${STATUS_STYLES[t.status]}`}>
          {STATUS_LABELS[t.status]}
        </span>
      </div>

      <p className="text-sm text-dash-text italic">{t.content}</p>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-dash-legend">
        <span>
          {t.mission ? `${t.mission.title} — ${t.mission.country}` : (REPORT_TYPE_LABELS[t.type] || 'Type non renseigné')}
          {(t.mois || t.annee) && ` · ${t.mois ? MONTHS[t.mois] : ''} ${t.annee || ''}`}
        </span>
        <label className="flex items-center gap-1 text-dash-action cursor-pointer">
          <input
            type="checkbox"
            checked={t.show_homepage}
            onChange={() => handleToggleHomepage(t)}
            className="w-3.5 h-3.5 accent-dash-action"
          />
          Sur l'accueil
        </label>
      </div>

      <div className="flex flex-wrap gap-2 mt-1">
        <button
          onClick={() => setEditingTestimonial(t)}
          className="px-3 py-2.5 md:py-1.5 text-xs text-dash-action border border-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
        >
          Modifier
        </button>
        {t.status !== 'approved' && (
          <button
            onClick={() => setStatusChangeTarget({ testimonial: t, newStatus: 'approved' })}
            className="px-3 py-2.5 md:py-1.5 text-xs text-dash-success border border-dash-success rounded-lg hover:bg-dash-success/10 transition-colors"
          >
            Approuver
          </button>
        )}
        {t.status !== 'rejected' && (
          <button
            onClick={() => setStatusChangeTarget({ testimonial: t, newStatus: 'rejected' })}
            className="px-3 py-2.5 md:py-1.5 text-xs text-dash-warning border border-dash-warning rounded-lg hover:bg-dash-warning/10 transition-colors"
          >
            Refuser
          </button>
        )}
        <button
          onClick={() => setTestimonialToDelete(t)}
          className="px-3 py-2.5 md:py-1.5 text-xs text-dash-danger border border-dash-danger rounded-lg hover:bg-dash-danger/10 transition-colors"
        >
          Supprimer
        </button>
      </div>

    </div>
  )

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-6">Témoignages & rapports de mission</h1>

      <AnchorNav sections={ANCHOR_SECTIONS} variant="dashboard" />

      {/* ── Filtres partagés ── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-8 mb-4">
        <select
          value={vueFilter}
          onChange={handleVueChange}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
        >
          <option value="">Tous les types</option>
          <option value="temoignages">Témoignages</option>
          <option value="rapports">Rapports de mission</option>
        </select>

        {vueFilter === 'temoignages' && (
          <select
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
          >
            <option value="">Tous les statuts</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        )}

        <select
          value={typeFilter}
          onChange={handleFilterChange(setTypeFilter)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
        >
          <option value="">Toutes les missions</option>
          {FILTERS_MISSION_TYPE.filter(f => f.value !== null).map(f => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>

        <select
          value={countryFilter}
          onChange={handleFilterChange(setCountryFilter)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
        >
          <option value="">Tous les pays</option>
          {countryOptions.map(f => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>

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
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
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
        <section id="rapports" className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-heading font-semibold text-lg text-dash-title">Rapports de mission</h2>
            <button
              onClick={() => { setEditingReport(null); setReportModalOpen(true) }}
              className="px-4 py-2 bg-dash-action text-white text-sm rounded-lg hover:bg-dash-action/90 transition-colors"
            >
              + Ajouter un rapport
            </button>
          </div>

          {reportsLoading ? (
            <p className="text-dash-legend text-sm italic">Chargement...</p>
          ) : filteredReports.length === 0 ? (
            <p className="text-dash-legend text-sm py-8 text-center">Aucun rapport pour ces critères.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filteredReports.map(r => (
                <div key={r.id} className="border border-gray-200 rounded-lg p-3 flex flex-col gap-3 bg-dash-action/5">

                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.is_active ? 'bg-dash-success/10 text-dash-success' : 'bg-dash-warning/10 text-dash-warning'
                    }`}>
                      {r.is_active ? 'Actif' : 'Inactif'}
                    </span>
                    <span className="text-xs text-dash-legend">{r.annee}</span>
                  </div>

                  <div>
                    <p className="text-sm text-dash-text font-medium truncate" title={r.auteur}>{r.auteur}</p>
                    <p className="text-xs text-dash-legend">
                      {REPORT_TYPE_LABELS[r.type] || r.type}{r.destination ? ` — ${r.destination}` : ''}
                    </p>
                  </div>

                                    <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      <button
                        onClick={() => { setEditingReport(r); setReportModalOpen(true) }}
                        className="p-1.5 text-dash-legend hover:text-dash-action hover:bg-dash-action/10 rounded"
                        aria-label={`Modifier le rapport de ${r.auteur}`}
                      >
                        <IconEdit size={16} />
                      </button>
                      <button
                        onClick={() => setReportToTogglePause(r)}
                        className={`p-1.5 text-dash-legend rounded ${
                          r.is_active ? 'hover:text-dash-warning hover:bg-dash-warning/10' : 'hover:text-dash-success hover:bg-dash-success/10'
                        }`}
                        aria-label={r.is_active ? `Mettre en pause` : `Reprendre`}
                      >
                        {r.is_active ? <IconPause size={16} /> : <IconPublish size={16} />}
                      </button>
                      <button
                        onClick={() => setReportToHardDelete(r)}
                        className="p-1.5 text-dash-legend hover:text-dash-danger hover:bg-dash-danger/10 rounded"
                        aria-label={`Supprimer définitivement`}
                      >
                        <IconDelete size={16} />
                      </button>
                    </div>
                    <a
                      href={r.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-dash-action hover:underline"
                    >
                      Voir le PDF →
                    </a>
                  </div>

                </div>
              ))}
            </div>
          )}
        </section>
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
        <ConfirmModal
          title="Supprimer définitivement"
          message={`Voulez-vous supprimer définitivement le témoignage de "${testimonialToDelete.author_name}" ?\n\nCette action est irréversible (droit à l'oubli RGPD).`}
          confirmLabel="Supprimer définitivement"
          onConfirm={confirmDelete}
          onCancel={() => setTestimonialToDelete(null)}
        />
      )}

      {statusChangeTarget && (
        <ConfirmModal
          variant={statusChangeTarget.newStatus === 'approved' ? 'success' : 'warning'}
          title={statusChangeTarget.newStatus === 'approved' ? 'Approuver ce témoignage' : 'Refuser ce témoignage'}
          message={
            statusChangeTarget.newStatus === 'approved'
              ? `Approuver le témoignage de "${statusChangeTarget.testimonial.author_name}" ?\n\nIl sera visible sur le site.`
              : `Refuser le témoignage de "${statusChangeTarget.testimonial.author_name}" ?\n\nIl ne sera plus visible sur le site, et retiré de l'accueil si mis en avant.`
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
        <ConfirmModal
          variant={reportToTogglePause.is_active ? 'warning' : 'success'}
          title={reportToTogglePause.is_active ? 'Mettre en pause' : 'Réactiver'}
          message={
            reportToTogglePause.is_active
              ? `Mettre en pause le rapport de "${reportToTogglePause.auteur}" ?\n\nIl deviendra invisible sur le site, mais reste récupérable.`
              : `Réactiver le rapport de "${reportToTogglePause.auteur}" ?\n\nIl redeviendra visible sur le site.`
          }
          confirmLabel={reportToTogglePause.is_active ? 'Mettre en pause' : 'Réactiver'}
          onConfirm={confirmReportTogglePause}
          onCancel={() => setReportToTogglePause(null)}
        />
      )}

      {reportToHardDelete && (
        <ConfirmModal
          title="Supprimer définitivement"
          message={`Voulez-vous supprimer définitivement le rapport de "${reportToHardDelete.auteur}" ?\n\nCette action est irréversible.`}
          confirmLabel="Supprimer définitivement"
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