import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, hasSupabaseConfig } from '../services/supabase'

const initialFormData = {
  first_name: '',
  last_name: '',
  age: '',
  dob: '',
  gender: '',
  email: '',
  telephone: '',
  saved: false,
  baptized: false,
  place_of_fellowship: '',
  mother_name: '',
  father_name: '',
  pastor_parent: '',
  church_name: '',
  church_address: '',
  how_know_program: '',
  feel_about_pk: '',
  suggestions: ''
}

const steps = [
  { id: 'personal', label: 'Personal Information' },
  { id: 'parents', label: 'Parents Information' },
  { id: 'community', label: 'Summit / Community' }
]

const Registration = () => {
  const [isPK, setIsPK] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [activeStep, setActiveStep] = useState('personal')
  const [formData, setFormData] = useState(initialFormData)
  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    if (!hasSupabaseConfig || !supabase) {
      setMessage('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to enable registration.')
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.from('registrations').insert([
        {
          ...formData,
          is_pk: true,
          saved: formData.saved ? 'Yes' : 'No',
          baptized: formData.baptized ? 'Yes' : 'No'
        }
      ])

      if (error) throw error

      setMessage('Registration received successfully.')
      setSubmitted(true)

      window.setTimeout(() => {
        navigate('/dashboard')
      }, 2200)
    } catch (error) {
      setMessage(error.message)
      setLoading(false)
    }
  }

  if (isPK === null) {
    return (
      <div style={centerShell}>
        <div style={choiceCard}>
          <p style={eyebrow}>Before registration</p>
          <h1 style={choiceTitle}>Are you a Pastor’s Kid?</h1>
          <p style={choiceText}>
            This registration is only for Pastor’s Kids. Please choose the option that describes you so we can guide you correctly.
          </p>

          <div style={choiceGrid}>
            <button type="button" onClick={() => setIsPK(true)} style={choiceButtonPrimary}>
              Yes, I’m a Pastor’s Kid
            </button>
            <button type="button" onClick={() => setIsPK(false)} style={choiceButtonSecondary}>
              No, I’m not
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isPK === false) {
    return (
      <div style={centerShell}>
        <div style={noticeCard}>
          <p style={noticeIcon}>✋</p>
          <h1 style={choiceTitle}>Registration not required</h1>
          <p style={choiceText}>
            You are not required to register for this form because it is reserved for Pastor’s Kids.
          </p>
          <button type="button" onClick={() => navigate('/')} style={homeButton}>
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={pageShell}>
      {!hasSupabaseConfig && (
        <div style={envNotice}>
          Supabase environment variables are missing. The form will render, but submissions will be disabled until .env is configured.
        </div>
      )}
      <div style={formShell}>
        <div style={formHero}>
          <p style={eyebrow}>Registration</p>
          <h1 style={formTitle}>Pastor’s Kid Summit Form</h1>
          <p style={choiceText}>
            Complete all required fields. The form is organized into sections so it feels clearer for participants and easier to manage later.
          </p>
          <div style={stepRow}>
            {steps.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                style={activeStep === step.id ? stepButtonActive : stepButton}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>

        {submitted ? (
          <div style={successCard}>
            <p style={successIcon}>✓</p>
            <h2 style={successTitle}>Registration submitted</h2>
            <p style={choiceText}>{message}</p>
            <p style={mutedLine}>Redirecting to dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={formBody}>
            <section style={{ ...sectionCard, display: activeStep === 'personal' ? 'block' : 'none' }}>
              <SectionTitle number="01" title="Personal Information" />
              <FieldGrid>
                <TextField label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} required />
                <TextField label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} required />
                <TextField label="Age" name="age" type="number" value={formData.age} onChange={handleChange} required />
                <TextField label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} required />
                <SelectField label="Gender" name="gender" value={formData.gender} onChange={handleChange} required options={['Male', 'Female', 'Prefer not to say']} />
                <TextField label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
                <TextField label="Telephone" name="telephone" value={formData.telephone} onChange={handleChange} required />
                <TextField label="Place of Fellowship" name="place_of_fellowship" value={formData.place_of_fellowship} onChange={handleChange} required fullWidth />
              </FieldGrid>

              <ToggleRow>
                <ToggleField label="Saved" name="saved" checked={formData.saved} onChange={handleChange} />
                <ToggleField label="Baptized" name="baptized" checked={formData.baptized} onChange={handleChange} />
              </ToggleRow>

              <SectionActions>
                <button type="button" onClick={() => setActiveStep('parents')} style={nextButton}>Continue</button>
              </SectionActions>
            </section>

            <section style={{ ...sectionCard, display: activeStep === 'parents' ? 'block' : 'none' }}>
              <SectionTitle number="02" title="Parents’ Information" />
              <FieldGrid>
                <TextField label="Mother’s Name" name="mother_name" value={formData.mother_name} onChange={handleChange} required />
                <TextField label="Father’s Name" name="father_name" value={formData.father_name} onChange={handleChange} required />
                <SelectField label="Who is the Pastor?" name="pastor_parent" value={formData.pastor_parent} onChange={handleChange} required options={['Mother', 'Father', 'Both']} />
                <TextField label="Church Name" name="church_name" value={formData.church_name} onChange={handleChange} required />
                <TextField label="Church Address" name="church_address" value={formData.church_address} onChange={handleChange} required fullWidth />
              </FieldGrid>

              <SectionActions>
                <button type="button" onClick={() => setActiveStep('personal')} style={ghostButton}>Back</button>
                <button type="button" onClick={() => setActiveStep('community')} style={nextButton}>Continue</button>
              </SectionActions>
            </section>

            <section style={{ ...sectionCard, display: activeStep === 'community' ? 'block' : 'none' }}>
              <SectionTitle number="03" title="Summit / Community" />
              <StackedFields>
                <TextAreaField label="How did you know about Pastor’s Kid Programs?" name="how_know_program" value={formData.how_know_program} onChange={handleChange} placeholder="Church, friend, social media, event, or another source" />
                <TextAreaField label="How do you feel to be called a Pastor’s Kid?" name="feel_about_pk" value={formData.feel_about_pk} onChange={handleChange} placeholder="Share your honest thoughts and experience" />
                <TextAreaField label="Any suggestions?" name="suggestions" value={formData.suggestions} onChange={handleChange} placeholder="Ideas for the summit or the PK community" />
              </StackedFields>

              <SectionActions>
                <button type="button" onClick={() => setActiveStep('parents')} style={ghostButton}>Back</button>
                <button type="submit" disabled={loading} style={submitButton}>
                  {loading ? 'Submitting...' : 'Submit Registration'}
                </button>
              </SectionActions>
            </section>

            {message && !submitted && <MessageBox message={message} />}
          </form>
        )}
      </div>
    </div>
  )
}

const SectionTitle = ({ number, title }) => (
  <div style={{ marginBottom: '1rem' }}>
    <p style={sectionNumber}>{number}</p>
    <h2 style={sectionHeading}>{title}</h2>
  </div>
)

const TextField = ({ label, fullWidth, ...props }) => (
  <label style={fullWidth ? { ...fieldLabel, gridColumn: '1 / -1' } : fieldLabel}>
    <span style={fieldText}>{label}</span>
    <input {...props} style={inputStyle} />
  </label>
)

const SelectField = ({ label, options, fullWidth, ...props }) => (
  <label style={fullWidth ? { ...fieldLabel, gridColumn: '1 / -1' } : fieldLabel}>
    <span style={fieldText}>{label}</span>
    <select {...props} style={inputStyle}>
      <option value="">Select an option</option>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  </label>
)

const TextAreaField = ({ label, ...props }) => (
  <label style={fieldLabel}>
    <span style={fieldText}>{label}</span>
    <textarea {...props} style={{ ...inputStyle, minHeight: '120px', resize: 'vertical' }} />
  </label>
)

const ToggleField = ({ label, ...props }) => (
  <label style={toggleLabel}>
    <input type="checkbox" {...props} style={checkboxStyle} />
    <span>{label}</span>
  </label>
)

const ToggleRow = ({ children }) => <div style={toggleRow}>{children}</div>

const MessageBox = ({ message }) => (
  <div style={messageBox}>{message}</div>
)

const centerShell = {
  minHeight: 'calc(100vh - 86px)',
  display: 'grid',
  placeItems: 'center',
  padding: '2rem 1.25rem'
}

const pageShell = {
  maxWidth: '1240px',
  margin: '0 auto',
  padding: '2rem 1.25rem 4rem'
}

const choiceCard = {
  width: '100%',
  maxWidth: '720px',
  padding: '2.2rem',
  borderRadius: '32px',
  background: 'var(--surface)',
  boxShadow: 'var(--shadow)',
  border: '1px solid rgba(98,74,52,0.12)',
  textAlign: 'center'
}

const noticeCard = {
  width: '100%',
  maxWidth: '560px',
  padding: '2.2rem',
  borderRadius: '32px',
  background: 'var(--surface)',
  boxShadow: 'var(--shadow)',
  border: '1px solid rgba(98,74,52,0.12)',
  textAlign: 'center'
}

const eyebrow = {
  color: 'var(--gold-deep)',
  textTransform: 'uppercase',
  letterSpacing: '0.14em',
  fontSize: '0.78rem',
  fontWeight: 800,
  marginBottom: '0.9rem'
}

const choiceTitle = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(2.4rem, 5vw, 4.2rem)',
  lineHeight: 1,
  marginBottom: '0.85rem'
}

const choiceText = {
  color: 'var(--muted)',
  lineHeight: 1.8,
  maxWidth: '58ch',
  margin: '0 auto'
}

const choiceGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '0.9rem',
  marginTop: '1.8rem'
}

const choiceButtonPrimary = {
  padding: '1rem 1.25rem',
  borderRadius: '18px',
  border: 'none',
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  fontWeight: 800,
  boxShadow: '0 16px 36px rgba(124,92,34,0.24)'
}

const choiceButtonSecondary = {
  padding: '1rem 1.25rem',
  borderRadius: '18px',
  border: '1px solid rgba(98,74,52,0.14)',
  background: 'rgba(255,255,255,0.62)',
  color: 'var(--text)',
  fontWeight: 800
}

const noticeIcon = {
  fontSize: '3rem',
  marginBottom: '0.5rem'
}

const homeButton = {
  marginTop: '1.5rem',
  padding: '0.95rem 1.3rem',
  borderRadius: '999px',
  border: 'none',
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  fontWeight: 800,
  boxShadow: '0 16px 36px rgba(124,92,34,0.24)'
}

const formShell = {
  background: 'var(--surface)',
  border: '1px solid rgba(98,74,52,0.12)',
  borderRadius: '32px',
  boxShadow: 'var(--shadow)',
  overflow: 'hidden'
}

const formHero = {
  padding: '2rem',
  borderBottom: '1px solid rgba(98,74,52,0.12)',
  background: 'linear-gradient(135deg, rgba(34,24,18,0.06), rgba(184,137,56,0.08))'
}

const formTitle = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(2.5rem, 5vw, 4.4rem)',
  lineHeight: 1,
  marginBottom: '0.75rem'
}

const stepRow = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.75rem',
  marginTop: '1.2rem'
}

const stepButton = {
  padding: '0.8rem 1rem',
  borderRadius: '999px',
  border: '1px solid rgba(98,74,52,0.16)',
  background: 'rgba(255,255,255,0.7)',
  color: 'var(--text)',
  fontWeight: 800
}

const stepButtonActive = {
  ...stepButton,
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  border: 'none'
}

const formBody = {
  padding: '1.5rem'
}

const sectionCard = {
  padding: '1.25rem',
  borderRadius: '24px',
  background: 'rgba(255,255,255,0.62)',
  border: '1px solid rgba(98,74,52,0.12)'
}

const sectionNumber = {
  color: 'var(--gold-deep)',
  fontSize: '0.78rem',
  fontWeight: 800,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  marginBottom: '0.35rem'
}

const sectionHeading = {
  fontSize: '1.5rem',
  color: '#2f241b'
}

const FieldGrid = ({ children }) => <div style={fieldGrid}>{children}</div>

const StackedFields = ({ children }) => <div style={stackedFields}>{children}</div>

const fieldGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '1rem'
}

const stackedFields = {
  display: 'grid',
  gap: '1rem'
}

const fieldLabel = {
  display: 'grid',
  gap: '0.45rem'
}

const fieldText = {
  fontSize: '0.92rem',
  fontWeight: 700,
  color: '#3d332b'
}

const inputStyle = {
  width: '100%',
  padding: '0.95rem 1rem',
  borderRadius: '16px',
  border: '1px solid rgba(98,74,52,0.14)',
  background: 'rgba(255,255,255,0.82)',
  color: 'var(--text)'
}

const toggleRow = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1rem',
  marginTop: '1rem'
}

const toggleLabel = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.7rem',
  padding: '0.85rem 1rem',
  borderRadius: '16px',
  background: 'rgba(255,255,255,0.72)',
  border: '1px solid rgba(98,74,52,0.14)',
  fontWeight: 700
}

const checkboxStyle = {
  width: '1rem',
  height: '1rem'
}

const SectionActions = ({ children }) => <div style={actionsRow}>{children}</div>

const actionsRow = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '0.75rem',
  marginTop: '1.25rem'
}

const nextButton = {
  padding: '0.95rem 1.2rem',
  borderRadius: '999px',
  border: 'none',
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  fontWeight: 800
}

const ghostButton = {
  padding: '0.95rem 1.2rem',
  borderRadius: '999px',
  border: '1px solid rgba(98,74,52,0.14)',
  background: 'rgba(255,255,255,0.72)',
  color: 'var(--text)',
  fontWeight: 800
}

const submitButton = {
  ...nextButton,
  minWidth: '200px'
}

const successCard = {
  margin: '1.25rem',
  padding: '2rem',
  borderRadius: '24px',
  background: 'linear-gradient(135deg, rgba(184,137,56,0.12), rgba(185,107,90,0.1))',
  textAlign: 'center'
}

const successIcon = {
  fontSize: '3rem',
  marginBottom: '0.5rem'
}

const successTitle = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: '2.4rem',
  marginBottom: '0.5rem'
}

const mutedLine = {
  marginTop: '0.75rem',
  color: 'var(--muted)'
}

const messageBox = {
  marginTop: '1rem',
  padding: '1rem 1.1rem',
  borderRadius: '16px',
  background: 'rgba(184, 137, 56, 0.12)',
  border: '1px solid rgba(184, 137, 56, 0.2)',
  color: '#5f4616',
  fontWeight: 700
}

const envNotice = {
  marginBottom: '1rem',
  padding: '1rem 1.1rem',
  borderRadius: '16px',
  background: 'rgba(140, 61, 43, 0.12)',
  border: '1px solid rgba(140, 61, 43, 0.2)',
  color: '#7d2f21',
  fontWeight: 700
}

export default Registration