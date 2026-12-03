import { useCallback, useEffect, useMemo, useState } from 'react'
import api, { errorMessage } from '../../lib/api'
import Modal from '../../components/ui/Modal'
import { Field, ErrorText, inputClass } from '../../components/forms/FormBits'
import { relTime } from '../../data/hospitalDemo'

const TABS = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
]

const TYPE_LABEL = { hospital: 'Hospital', blood_bank: 'Blood bank', both: 'Hospital & blood bank' }

function Kpi({ label, value, icon, tone, alert }) {
  return (
    <div
      className={`p-space-lg rounded-xl shadow-sm flex items-start justify-between ${
        alert ? 'bg-error-container/40' : 'bg-surface-container-lowest'
      }`}
    >
      <div className="flex flex-col gap-1">
        <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold tracking-wider">
          {label}
        </span>
        <span className="font-headline-md text-headline-md font-bold text-on-surface">{value}</span>
      </div>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tone}`}>
        <span className="material-symbols-outlined text-[22px]">{icon}</span>
      </div>
    </div>
  )
}

function Info({ icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
      <span className="material-symbols-outlined text-[16px]">{icon}</span>
      <span className="break-all">{children}</span>
    </span>
  )
}

function ApplicationCard({ h, onApprove, onReject, onLicense, licenseBusy }) {
  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-headline-sm text-headline-sm text-on-surface">{h.name}</h3>
          <p className="font-body-sm text-body-sm text-secondary">
            {TYPE_LABEL[h.facility_type] || h.facility_type} · {h.city}, {h.state} {h.pin}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {h.status === 'approved' && (
            <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
              {h.facility_code}
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold ${
              h.license_uploaded
                ? 'bg-surface-container-high text-on-surface'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {h.license_uploaded ? 'License uploaded' : 'No license'}
          </span>
          <span className="font-body-sm text-body-sm text-secondary">
            Applied {relTime(new Date(h.created_at))}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 font-body-sm text-body-sm">
        <Info icon="badge">Registration no. {h.reg_number}</Info>
        <Info icon="person">
          {h.contact_name} · {h.contact_mobile}
        </Info>
        <Info icon="mail">Staff login: {h.staff_email}</Info>
        <Info icon="call">
          {h.phone} · Emergency {h.emergency_phone}
        </Info>
        <Info icon="location_on">{h.address}</Info>
        <Info icon="water_drop">{h.components.join(', ') || 'No components listed'}</Info>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {h.license_uploaded && (
          <button
            type="button"
            onClick={() => onLicense(h)}
            disabled={licenseBusy}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">description</span>
            {licenseBusy ? 'Opening…' : 'View license'}
          </button>
        )}
        <span className="flex-1" />
        {h.status !== 'approved' && (
          <>
            {h.status === 'pending' && (
              <button
                type="button"
                onClick={() => onReject(h)}
                className="h-10 px-5 rounded-full bg-surface-container-low hover:bg-error-container text-error font-label-md text-label-md transition-colors cursor-pointer"
              >
                Reject
              </button>
            )}
            <button
              type="button"
              onClick={() => onApprove(h)}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              {h.status === 'rejected' ? 'Approve anyway' : 'Approve'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function ApproveModal({ h, onClose, onDone }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const confirm = async () => {
    try {
      setBusy(true)
      setError('')
      const { data } = await api.post(`/admin/hospitals/${h.id}/approve`)
      onDone(data)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal title="Approve this application?" subtitle={h.name} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="font-body-md text-body-md text-on-surface-variant">
          The facility gets the code <strong>HSP-{String(h.id).padStart(4, '0')}</strong> and can sign
          in with {h.staff_email}.
        </p>
        {!h.license_uploaded && (
          <p className="p-3 rounded-lg bg-amber-100 text-amber-800 font-body-sm text-body-sm">
            No license has been uploaded for this application. Check the registration number
            ({h.reg_number}) yourself before approving.
          </p>
        )}
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-full bg-surface-container-low hover:bg-surface-container-high font-label-md text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="h-11 px-6 rounded-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Approving…' : 'Approve'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function ApprovedModal({ h, result, onClose }) {
  const [copied, setCopied] = useState(false)
  const message = `Your RedSync application for ${h.name} is approved.\nFacility code: ${result.facility_code}\nLogin email: ${result.staff_email}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
    } catch {
      /* clipboard not available: the text is still shown */
    }
  }

  return (
    <Modal title="Application approved" subtitle={h.name} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="font-body-md text-body-md text-on-surface-variant">
          There is no email service yet, so send these details to the facility yourself.
        </p>
        <pre className="p-4 rounded-lg bg-surface-container-low font-body-md text-body-md whitespace-pre-wrap break-all">
          {message}
        </pre>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-surface-container-low hover:bg-surface-container-high font-label-md text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">content_copy</span>
            {copied ? 'Copied' : 'Copy details'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-6 rounded-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  )
}

function RejectModal({ h, onClose, onDone }) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const confirm = async () => {
    try {
      setBusy(true)
      setError('')
      await api.post(`/admin/hospitals/${h.id}/reject`, { reason: reason.trim() || null })
      onDone()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal title="Reject this application?" subtitle={h.name} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="Reason (shown to the facility)" htmlFor="reject-reason" optional>
          <textarea
            id="reject-reason"
            rows={3}
            maxLength={200}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Registration number could not be verified"
            className={`${inputClass(false)} h-auto py-3 resize-none`}
          />
        </Field>
        <p className="font-body-sm text-body-sm text-secondary">
          You can still approve a rejected application later from the Rejected tab.
        </p>
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-full bg-surface-container-low hover:bg-surface-container-high font-label-md text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="h-11 px-6 rounded-full bg-error hover:opacity-90 text-on-error font-label-md text-label-md disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Rejecting…' : 'Reject'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function AdminApplications() {
  const [rows, setRows] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [tab, setTab] = useState('pending')
  const [search, setSearch] = useState('')
  const [approving, setApproving] = useState(null)
  const [approvedInfo, setApprovedInfo] = useState(null)
  const [rejecting, setRejecting] = useState(null)
  const [licenseBusy, setLicenseBusy] = useState(null)

  const load = useCallback(async () => {
    try {
      const [list, st] = await Promise.all([
        api.get('/admin/hospitals', { params: { status: 'all' } }),
        api.get('/admin/stats'),
      ])
      setRows(list.data)
      setStats(st.data)
      setLoadError('')
    } catch (err) {
      setLoadError(errorMessage(err, 'Could not load applications.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, rejected: 0 }
    rows.forEach((h) => {
      c[h.status] = (c[h.status] || 0) + 1
    })
    return c
  }, [rows])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = rows.filter(
      (h) =>
        h.status === tab &&
        (!q ||
          [h.name, h.city, h.reg_number, h.staff_email, h.facility_code, h.contact_name]
            .filter(Boolean)
            .some((v) => v.toLowerCase().includes(q)))
    )
    // Oldest pending application first, so nobody waits behind newer ones
    return tab === 'pending' ? [...list].reverse() : list
  }, [rows, tab, search])

  const openLicense = async (h) => {
    // Open the tab first: browsers block pop-ups opened after an async request
    const win = window.open('', '_blank')
    try {
      setLicenseBusy(h.id)
      setActionError('')
      const { data } = await api.get(`/admin/hospitals/${h.id}/license`, { responseType: 'blob' })
      const url = URL.createObjectURL(data)
      if (win) win.location.href = url
      else window.location.href = url
      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch {
      if (win) win.close()
      setActionError('Could not open the license file.')
    } finally {
      setLicenseBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-space-lg">
      <div>
        <h1 className="font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface tracking-tight">
          Hospital applications
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Check each application, then approve it to give the facility its login code.
        </p>
      </div>

      {(loadError || actionError) && (
        <div className="p-4 rounded-lg bg-error-container text-on-error-container font-body-md text-body-md">
          {loadError || actionError}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter">
        <Kpi
          label="Pending"
          value={counts.pending}
          icon="hourglass_top"
          tone="bg-amber-100 text-amber-800"
          alert={counts.pending > 0}
        />
        <Kpi label="Approved" value={counts.approved} icon="verified" tone="bg-tertiary-fixed text-tertiary" />
        <Kpi label="Donors" value={stats?.donors ?? '–'} icon="groups" tone="bg-primary-fixed text-primary" />
        <Kpi
          label="Open requests"
          value={stats?.open_requests ?? '–'}
          icon="emergency"
          tone="bg-surface-container-high text-on-surface"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 bg-surface-container-low p-1 rounded-full">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                tab === t.id
                  ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.label} ({counts[t.id] || 0})
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, city, reg. number…"
          aria-label="Search applications"
          className="h-10 w-full sm:w-72 px-4 bg-surface-container-lowest rounded-full font-body-sm text-body-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
      </div>

      {loading ? (
        <p className="font-body-md text-body-md text-secondary">Loading…</p>
      ) : visible.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center font-body-md text-body-md text-secondary">
          {search
            ? 'No applications match your search.'
            : tab === 'pending'
              ? 'No applications are waiting. You are all caught up.'
              : `No ${tab} applications.`}
        </div>
      ) : (
        <div className="flex flex-col gap-gutter">
          {visible.map((h) => (
            <ApplicationCard
              key={h.id}
              h={h}
              onApprove={setApproving}
              onReject={setRejecting}
              onLicense={openLicense}
              licenseBusy={licenseBusy === h.id}
            />
          ))}
        </div>
      )}

      {approving && (
        <ApproveModal
          h={approving}
          onClose={() => setApproving(null)}
          onDone={(result) => {
            setApprovedInfo({ h: approving, result })
            setApproving(null)
            load()
          }}
        />
      )}
      {approvedInfo && (
        <ApprovedModal h={approvedInfo.h} result={approvedInfo.result} onClose={() => setApprovedInfo(null)} />
      )}
      {rejecting && (
        <RejectModal
          h={rejecting}
          onClose={() => setRejecting(null)}
          onDone={() => {
            setRejecting(null)
            load()
          }}
        />
      )}
    </div>
  )
}