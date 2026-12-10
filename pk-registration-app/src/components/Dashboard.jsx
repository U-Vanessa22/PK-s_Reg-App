import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase, hasSupabaseConfig } from '../services/supabase'

const Dashboard = () => {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({})
  const [searchTerm, setSearchTerm] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [session, setSession] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [adminCheckLoading, setAdminCheckLoading] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')

  useEffect(() => {
    if (!hasSupabaseConfig || !supabase) {
      setSessionLoading(false)
      return
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setSessionLoading(false)
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setAuthMessage(error.message)
      setSession(data.session)
      setSessionLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (sessionLoading) return

    if (!session?.user || !supabase) {
      setIsAdmin(false)
      setAdminCheckLoading(false)
      setRegistrations([])
      return
    }

    let active = true
    setAdminCheckLoading(true)
    supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setIsAdmin(false)
          setAuthMessage(`Could not verify admin access: ${error.message}`)
        } else if (!data) {
          setIsAdmin(false)
          setAuthMessage('This account is not authorized to access the dashboard.')
        } else {
          setIsAdmin(true)
          setAuthMessage('')
        }
        setAdminCheckLoading(false)
      })

    return () => {
      active = false
    }
  }, [session, sessionLoading])

  const fetchRegistrations = useCallback(async () => {
    if (!hasSupabaseConfig || !supabase) {
      setRegistrations([])
      setStatusMessage('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable the dashboard.')
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRegistrations(data || [])
      setStatusMessage('')
    } catch (error) {
      setStatusMessage(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) void fetchRegistrations()
  }, [isAdmin, fetchRegistrations])

  const handleLogin = async (event) => {
    event.preventDefault()
    setAuthMessage('')

    if (!supabase) {
      setAuthMessage('Supabase is not configured.')
      return
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword
      })

      if (error) throw error
      setSession(data.session)
      setAdminPassword('')
    } catch (error) {
      setAuthMessage(error.message)
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return

    const { error } = await supabase.auth.signOut()
    if (error) {
      setAuthMessage(error.message)
      return
    }

    setSession(null)
    setRegistrations([])
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this registration?')) return

    if (!hasSupabaseConfig || !supabase) {
      setStatusMessage('Supabase is not configured yet.')
      return
    }

    try {
      const { error } = await supabase.from('registrations').delete().eq('id', id)
      if (error) throw error

      setRegistrations((current) => current.filter((registration) => registration.id !== id))
      setStatusMessage('Registration deleted successfully.')
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  const handleEdit = (registration) => {
    setEditingId(registration.id)
    setEditData(registration)
  }

  const handleUpdate = async (id) => {
    if (!hasSupabaseConfig || !supabase) {
      setStatusMessage('Supabase is not configured yet.')
      return
    }

    try {
      const { error } = await supabase.from('registrations').update(editData).eq('id', id)
      if (error) throw error

      setRegistrations((current) => current.map((registration) => (registration.id === id ? { ...registration, ...editData } : registration)))
      setEditingId(null)
      setStatusMessage('Registration updated successfully.')
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const name = `${registration.first_name || ''} ${registration.last_name || ''}`.toLowerCase()
      const email = (registration.email || '').toLowerCase()
      const church = (registration.church_name || '').toLowerCase()
      const matchesSearch = [name, email, church].some((value) => value.includes(searchTerm.toLowerCase()))
      const matchesDate = filterDate ? new Date(registration.created_at).toLocaleDateString() === new Date(filterDate).toLocaleDateString() : true
      return matchesSearch && matchesDate
    })
  }, [registrations, searchTerm, filterDate])

  const exportCsv = () => {
    if (filteredRegistrations.length === 0) {
      setStatusMessage('No data available to export.')
      return
    }

    const headers = ['Full Name', 'Email', 'Telephone', 'Church', 'Saved', 'Baptized', 'Date Registered']
    const rows = filteredRegistrations.map((registration) => [
      `${registration.first_name || ''} ${registration.last_name || ''}`.trim(),
      registration.email || '',
      registration.telephone || '',
      registration.church_name || '',
      registration.saved || 'No',
      registration.baptized || 'No',
      registration.created_at ? new Date(registration.created_at).toLocaleDateString() : ''
    ])

    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `pk_registrations_${new Date().toISOString().split('T')[0]}.csv`
    anchor.click()
    window.URL.revokeObjectURL(url)
    setStatusMessage('CSV report downloaded.')
  }

  const totalCount = registrations.length
  const filteredCount = filteredRegistrations.length
  const savedCount = registrations.filter((registration) => registration.saved === 'Yes' || registration.saved === true).length
  const baptizedCount = registrations.filter((registration) => registration.baptized === 'Yes' || registration.baptized === true).length

  if (sessionLoading || (session && adminCheckLoading)) {
    return (
      <div style={stateShell}>
        <div style={stateCard}>Checking dashboard access...</div>
      </div>
    )
  }

  if (!hasSupabaseConfig || !supabase) {
    return (
      <div style={stateShell}>
        <div style={stateCard}>Supabase is not configured. Add the Supabase URL and publishable key to enable dashboard access.</div>
      </div>
    )
  }

  if (!session) {
    return (
      <div style={stateShell}>
        <form onSubmit={handleLogin} style={unlockCard}>
          <p style={eyebrow}>Admin access</p>
          <h1 style={unlockTitle}>Admin sign in</h1>
          <p style={lead}>
            Sign in with an authorized admin account to view and manage registration data.
          </p>

          <label style={unlockField}>
            <span style={unlockLabel}>Email</span>
            <input
              type="email"
              value={adminEmail}
              onChange={(event) => setAdminEmail(event.target.value)}
              style={filterInput}
              autoComplete="username"
              required
            />
          </label>

          <label style={unlockField}>
            <span style={unlockLabel}>Password</span>
            <input
              type="password"
              value={adminPassword}
              onChange={(event) => setAdminPassword(event.target.value)}
              style={filterInput}
              autoComplete="current-password"
              required
            />
          </label>

          {authMessage && <div style={unlockErrorBox}>{authMessage}</div>}
          <button type="submit" style={actionPrimary}>Sign in</button>
        </form>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div style={stateShell}>
        <div style={unlockCard}>
          <p style={eyebrow}>Admin access</p>
          <h1 style={unlockTitle}>Access denied</h1>
          <p style={lead}>{authMessage || 'This account is not authorized to access the dashboard.'}</p>
          <button type="button" onClick={handleSignOut} style={actionPrimary}>Sign out</button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div style={stateShell}>
        <div style={stateCard}>Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div style={pageShell}>
      <div style={heroPanel}>
        <div>
          <p style={eyebrow}>Admin dashboard</p>
          <h1 style={title}>Registration Intelligence</h1>
          <p style={lead}>
            Monitor every registration, edit records when needed, delete entries when necessary, and export clean reports for the day.
          </p>
        </div>

        <div style={metricRow}>
          <Metric label="Total registrations" value={totalCount} />
          <Metric label="Visible results" value={filteredCount} />
          <Metric label="Saved" value={savedCount} />
          <Metric label="Baptized" value={baptizedCount} />
        </div>
      </div>

      <div style={toolbarCard}>
        <div style={searchGrid}>
          <input
            type="text"
            placeholder="Search by name, email, or church"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            style={filterInput}
          />
          <input
            type="date"
            value={filterDate}
            onChange={(event) => setFilterDate(event.target.value)}
            style={filterInput}
          />
        </div>

        <div style={actionRow}>
          <button onClick={exportCsv} style={actionPrimary}>Download Report</button>
          <button onClick={fetchRegistrations} style={actionSecondary}>Refresh</button>
          {filterDate && <button onClick={() => setFilterDate('')} style={actionGhost}>Clear Date Filter</button>}
          <button onClick={handleSignOut} style={actionGhost}>Sign out</button>
        </div>
      </div>

      {statusMessage && <div style={statusBox}>{statusMessage}</div>}

      <div style={tableCard}>
        {filteredRegistrations.length === 0 ? (
          <div style={emptyState}>
            <p style={emptyIcon}>📭</p>
            <h2 style={emptyTitle}>{registrations.length === 0 ? 'No registrations yet' : 'No matching records'}</h2>
            <p style={lead}>{registrations.length === 0 ? 'The dashboard will populate when people submit the form.' : 'Try a different search or clear the filter.'}</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Contact</th>
                  <th style={thStyle}>Church</th>
                  <th style={thStyle}>Faith</th>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((registration) => {
                  const isEditing = editingId === registration.id

                  return (
                    <tr key={registration.id} style={rowStyle}>
                      <td style={tdStyle}>
                        {isEditing ? (
                          <div style={editStack}>
                            <input value={editData.first_name || ''} onChange={(event) => setEditData({ ...editData, first_name: event.target.value })} placeholder="First name" style={miniInput} />
                            <input value={editData.last_name || ''} onChange={(event) => setEditData({ ...editData, last_name: event.target.value })} placeholder="Last name" style={miniInput} />
                          </div>
                        ) : (
                          <strong>{`${registration.first_name || ''} ${registration.last_name || ''}`.trim()}</strong>
                        )}
                      </td>
                      <td style={tdStyle}>
                        {isEditing ? (
                          <div style={editStack}>
                            <input value={editData.email || ''} onChange={(event) => setEditData({ ...editData, email: event.target.value })} placeholder="Email" style={miniInput} />
                            <input value={editData.telephone || ''} onChange={(event) => setEditData({ ...editData, telephone: event.target.value })} placeholder="Telephone" style={miniInput} />
                          </div>
                        ) : (
                          <div>
                            <div>{registration.email || '—'}</div>
                            <div style={mutedCell}>{registration.telephone || '—'}</div>
                          </div>
                        )}
                      </td>
                      <td style={tdStyle}>
                        {isEditing ? (
                          <input value={editData.church_name || ''} onChange={(event) => setEditData({ ...editData, church_name: event.target.value })} style={miniInput} />
                        ) : (
                          registration.church_name || '—'
                        )}
                      </td>
                      <td style={tdStyle}>
                        <Badge label={`Saved ${registration.saved === 'Yes' || registration.saved === true ? 'Yes' : 'No'}`} tone={registration.saved === 'Yes' || registration.saved === true ? 'positive' : 'neutral'} />
                        <Badge label={`Baptized ${registration.baptized === 'Yes' || registration.baptized === true ? 'Yes' : 'No'}`} tone={registration.baptized === 'Yes' || registration.baptized === true ? 'positive' : 'neutral'} />
                      </td>
                      <td style={tdStyle}>{registration.created_at ? new Date(registration.created_at).toLocaleDateString() : '—'}</td>
                      <td style={tdStyle}>
                        {isEditing ? (
                          <div style={editActions}>
                            <button type="button" onClick={() => handleUpdate(registration.id)} style={miniPrimary}>Save</button>
                            <button type="button" onClick={() => setEditingId(null)} style={miniSecondary}>Cancel</button>
                          </div>
                        ) : (
                          <div style={editActions}>
                            <button type="button" onClick={() => handleEdit(registration)} style={miniSecondary}>Edit</button>
                            <button type="button" onClick={() => handleDelete(registration.id)} style={miniDanger}>Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const Metric = ({ label, value }) => (
  <div style={metricCard}>
    <span style={metricLabel}>{label}</span>
    <strong style={metricValue}>{value}</strong>
  </div>
)

const Badge = ({ label, tone }) => (
  <span style={tone === 'positive' ? badgePositive : badgeNeutral}>{label}</span>
)

const pageShell = {
  maxWidth: '1320px',
  margin: '0 auto',
  padding: '2rem 1.25rem 4rem'
}

const heroPanel = {
  display: 'grid',
  gridTemplateColumns: '1.1fr 0.9fr',
  gap: '1rem',
  alignItems: 'end',
  marginBottom: '1.25rem',
  padding: '1.6rem',
  borderRadius: '32px',
  background: 'linear-gradient(135deg, rgba(34,24,18,0.95), rgba(106,76,34,0.86))',
  color: 'white',
  boxShadow: 'var(--shadow)'
}

const eyebrow = {
  color: 'rgba(255,245,227,0.72)',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  fontSize: '0.78rem',
  fontWeight: 800,
  marginBottom: '0.5rem'
}

const title = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(2.7rem, 6vw, 5rem)',
  lineHeight: 0.95,
  marginBottom: '0.75rem'
}

const lead = {
  color: 'rgba(255,248,240,0.82)',
  lineHeight: 1.7,
  maxWidth: '58ch'
}

const metricRow = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '0.75rem'
}

const metricCard = {
  padding: '1rem',
  borderRadius: '20px',
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.12)'
}

const metricLabel = {
  display: 'block',
  fontSize: '0.78rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'rgba(255,248,240,0.64)',
  marginBottom: '0.35rem'
}

const metricValue = {
  fontSize: '1.6rem'
}

const toolbarCard = {
  padding: '1.2rem',
  borderRadius: '24px',
  background: 'var(--surface)',
  border: '1px solid rgba(98,74,52,0.12)',
  boxShadow: '0 16px 40px rgba(76,52,25,0.08)',
  display: 'grid',
  gap: '1rem',
  marginBottom: '1rem'
}

const searchGrid = {
  display: 'grid',
  gridTemplateColumns: '1fr 220px',
  gap: '0.8rem'
}

const filterInput = {
  width: '100%',
  padding: '0.95rem 1rem',
  borderRadius: '16px',
  border: '1px solid rgba(98,74,52,0.14)',
  background: 'rgba(255,255,255,0.86)'
}

const actionRow = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.75rem'
}

const actionPrimary = {
  padding: '0.9rem 1.15rem',
  borderRadius: '999px',
  border: 'none',
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  fontWeight: 800
}

const actionSecondary = {
  ...actionPrimary,
  background: '#2f241b'
}

const actionGhost = {
  ...actionPrimary,
  background: 'rgba(255,255,255,0.7)',
  color: 'var(--text)',
  border: '1px solid rgba(98,74,52,0.14)'
}

const statusBox = {
  marginBottom: '1rem',
  padding: '1rem 1.1rem',
  borderRadius: '16px',
  background: 'rgba(184, 137, 56, 0.12)',
  border: '1px solid rgba(184, 137, 56, 0.2)',
  color: '#5f4616',
  fontWeight: 700
}

const tableCard = {
  padding: '1.2rem',
  borderRadius: '24px',
  background: 'var(--surface)',
  border: '1px solid rgba(98,74,52,0.12)',
  boxShadow: '0 16px 40px rgba(76,52,25,0.08)'
}

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse'
}

const thStyle = {
  textAlign: 'left',
  padding: '1rem',
  fontSize: '0.8rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#5a4b3e',
  borderBottom: '1px solid rgba(98,74,52,0.14)'
}

const rowStyle = {
  borderBottom: '1px solid rgba(98,74,52,0.1)'
}

const tdStyle = {
  padding: '1rem',
  verticalAlign: 'top'
}

const mutedCell = {
  color: 'var(--muted)',
  fontSize: '0.9rem',
  marginTop: '0.25rem'
}

const badgeNeutral = {
  display: 'inline-flex',
  padding: '0.35rem 0.6rem',
  borderRadius: '999px',
  background: 'rgba(255,255,255,0.72)',
  border: '1px solid rgba(98,74,52,0.14)',
  marginRight: '0.4rem',
  marginBottom: '0.4rem',
  fontSize: '0.82rem',
  fontWeight: 700
}

const badgePositive = {
  ...badgeNeutral,
  background: 'rgba(184, 137, 56, 0.12)',
  border: '1px solid rgba(184, 137, 56, 0.22)'
}

const editStack = {
  display: 'grid',
  gap: '0.45rem'
}

const miniInput = {
  width: '100%',
  padding: '0.7rem 0.8rem',
  borderRadius: '12px',
  border: '1px solid rgba(98,74,52,0.14)',
  background: 'rgba(255,255,255,0.86)'
}

const editActions = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.5rem'
}

const miniPrimary = {
  padding: '0.7rem 0.95rem',
  borderRadius: '999px',
  border: 'none',
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  fontWeight: 800
}

const miniSecondary = {
  ...miniPrimary,
  background: 'rgba(255,255,255,0.72)',
  color: 'var(--text)',
  border: '1px solid rgba(98,74,52,0.14)'
}

const miniDanger = {
  ...miniPrimary,
  background: '#8c3d2b'
}

const emptyState = {
  textAlign: 'center',
  padding: '3rem 1rem'
}

const emptyIcon = {
  fontSize: '2.6rem',
  marginBottom: '0.5rem'
}

const emptyTitle = {
  fontSize: '1.8rem',
  marginBottom: '0.5rem',
  fontFamily: 'Cormorant Garamond, serif'
}

const stateShell = {
  minHeight: 'calc(100vh - 86px)',
  display: 'grid',
  placeItems: 'center',
  padding: '2rem 1.25rem'
}

const stateCard = {
  padding: '1.5rem 1.8rem',
  borderRadius: '20px',
  background: 'var(--surface)',
  border: '1px solid rgba(98,74,52,0.12)',
  boxShadow: 'var(--shadow)'
}

const unlockCard = {
  width: '100%',
  maxWidth: '560px',
  padding: '2rem',
  borderRadius: '28px',
  background: 'var(--surface)',
  border: '1px solid rgba(98,74,52,0.12)',
  boxShadow: 'var(--shadow)',
  display: 'grid',
  gap: '1rem'
}

const unlockTitle = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(2.3rem, 5vw, 3.8rem)',
  lineHeight: 1,
  color: '#2f241b'
}

const unlockField = {
  display: 'grid',
  gap: '0.45rem'
}

const unlockLabel = {
  fontSize: '0.92rem',
  fontWeight: 700,
  color: '#3d332b'
}

const unlockErrorBox = {
  padding: '0.9rem 1rem',
  borderRadius: '14px',
  background: 'rgba(140, 61, 43, 0.12)',
  border: '1px solid rgba(140, 61, 43, 0.2)',
  color: '#7d2f21',
  fontWeight: 700
}

export default Dashboard