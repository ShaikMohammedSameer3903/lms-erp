import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { Modal } from '../components/ui/Modal.jsx'
import Form, { Field, SelectInput, TextInput } from '../components/ui/Form.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import {
  adminCreateLibraryLink,
  adminDeleteLibraryResource,
  adminUploadLibraryFile,
  libraryDownloadUrl,
  listLibraryResources,
} from '../services/libraryService'

export default function LibraryPage() {
  const { token, me } = useAuth()
  const { success, error: toastError } = useToast()
  const role = me?.role
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const data = await listLibraryResources(token)
      setItems(data || [])
    } catch (e) {
      toastError(e?.message || 'Failed to load library')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return items
    return (items || []).filter((x) => {
      return (
        String(x?.title || '').toLowerCase().includes(term) ||
        String(x?.type || '').toLowerCase().includes(term) ||
        String(x?.url || '').toLowerCase().includes(term)
      )
    })
  }, [items, q])

  return (
    <AppShell title="Library">
      <div className="card" style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ maxWidth: 320 }}
          placeholder="Search books, notes, YouTube…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" type="button" onClick={load} disabled={loading || busy}>
            Refresh
          </button>
          {isAdmin ? (
            <button className="btn btnPrimary" type="button" onClick={() => setCreateOpen(true)} disabled={busy}>
              Add Resource
            </button>
          ) : null}
        </div>
      </div>

      {loading ? <div className="card">Loading...</div> : null}

      <div className="card">
        {filtered.length === 0 ? (
          <div style={{ color: 'var(--muted)' }}>No library resources yet.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: '8px 6px' }}>Type</th>
                <th style={{ padding: '8px 6px' }}>Title</th>
                <th style={{ padding: '8px 6px' }}>Link / File</th>
                <th style={{ padding: '8px 6px' }}>Added</th>
                <th style={{ padding: '8px 6px' }}>By</th>
                {isAdmin ? <th style={{ padding: '8px 6px' }}>Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} style={{ borderTop: '1px solid rgba(15,23,42,0.08)' }}>
                  <td style={{ padding: '8px 6px' }}>{r.type}</td>
                  <td style={{ padding: '8px 6px' }}>{r.title}</td>
                  <td style={{ padding: '8px 6px' }}>
                    {r.url ? (
                      <a className="btn btnSecondary" href={r.url} target="_blank" rel="noreferrer">Open</a>
                    ) : (
                      <a className="btn btnSecondary" href={libraryDownloadUrl(r.id)}>Download</a>
                    )}
                  </td>
                  <td style={{ padding: '8px 6px' }}>{r.createdAt || '-'}</td>
                  <td style={{ padding: '8px 6px' }}>{r.createdByName || r.createdByEmail || '-'}</td>
                  {isAdmin ? (
                    <td style={{ padding: '8px 6px' }}>
                      <button
                        className="btn"
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true)
                          try {
                            await adminDeleteLibraryResource(token, r.id)
                            success('Deleted')
                            await load()
                          } catch (e) {
                            toastError(e?.message || 'Failed to delete')
                          } finally {
                            setBusy(false)
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add Library Resource">
        <Form
          initialValues={{ mode: 'LINK', type: 'YOUTUBE', title: '', url: '', file: null }}
          validate={(v) => {
            const out = {}
            if (!v.title?.trim()) out.title = 'Title is required'
            if (v.mode === 'LINK') {
              if (!v.url?.trim()) out.url = 'URL is required'
            } else {
              if (!v.file) out.file = 'File is required'
            }
            return out
          }}
          onSubmit={async (v) => {
            setBusy(true)
            try {
              if (v.mode === 'LINK') {
                await adminCreateLibraryLink(token, { type: v.type, title: v.title, url: v.url })
              } else {
                await adminUploadLibraryFile(token, { type: v.type, title: v.title, file: v.file })
              }
              success('Added')
              setCreateOpen(false)
              await load()
            } catch (e) {
              toastError(e?.message || 'Failed to add')
              throw e
            } finally {
              setBusy(false)
            }
          }}
        >
          {({ values, errors, setValue, submitting }) => (
            <>
              <Field label="Mode" error={errors.mode}>
                <SelectInput
                  value={values.mode}
                  onChange={(val) => {
                    setValue('mode', val)
                    if (val === 'LINK') setValue('type', 'YOUTUBE')
                    else setValue('type', 'PDF')
                  }}
                  options={[
                    { value: 'LINK', label: 'YouTube / Link' },
                    { value: 'FILE', label: 'Upload File (Book/PDF/Notes)' },
                  ]}
                />
              </Field>

              <Field label="Type" error={errors.type}>
                <SelectInput
                  value={values.type}
                  onChange={(val) => setValue('type', val)}
                  options={
                    values.mode === 'LINK'
                      ? [
                          { value: 'YOUTUBE', label: 'YouTube' },
                          { value: 'LINK', label: 'Link' },
                        ]
                      : [
                          { value: 'BOOK', label: 'Book' },
                          { value: 'PDF', label: 'PDF' },
                          { value: 'NOTES', label: 'Notes' },
                        ]
                  }
                />
              </Field>

              <Field label="Title" error={errors.title}>
                <TextInput value={values.title} onChange={(val) => setValue('title', val)} placeholder="e.g., DBMS Notes Unit 1" />
              </Field>

              {values.mode === 'LINK' ? (
                <Field label="URL" error={errors.url}>
                  <TextInput value={values.url} onChange={(val) => setValue('url', val)} placeholder="https://..." />
                </Field>
              ) : (
                <Field label="File" error={errors.file}>
                  <input className="input" type="file" onChange={(e) => setValue('file', e.target.files?.[0] || null)} />
                </Field>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn" type="button" onClick={() => setCreateOpen(false)} disabled={submitting || busy}>Cancel</button>
                <button className="btn btnPrimary" type="submit" disabled={submitting || busy}>{submitting ? 'Saving...' : 'Save'}</button>
              </div>
            </>
          )}
        </Form>
      </Modal>
    </AppShell>
  )
}
