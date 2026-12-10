import { Link } from 'react-router-dom'

const imageSet = ['PK1.jpg', 'PK 2.jpg', 'PK 3.jpg', 'PK 4.jpg', 'PK 5.jpg', 'PK 7.jpg', 'PK 8.jpg', 'PK 9.jpg']

const storyFrameLabels = [
  "PK's Edition",
  "Pastor's Parents",
  'Prayer Legacy',
  'Worship at Home',
  'Service in Motion',
  'Joyful Calling',
  'Generational Grace',
  'Rooted and Ready'
]

const homeMessages = [
  'Rooted in faith, not pressure.',
  'Built for service, leadership, and compassion.',
  'Known by grace and shaped by testimony.'
]

const Home = () => {
  const registrationOrigin = import.meta.env.PROD
    ? 'https://pk-s-reg-app.vercel.app'
    : window.location.origin
  const registrationUrl = new URL('/register', registrationOrigin).toString()

  return (
    <div style={pageShell}>
      <section style={heroGrid}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={eyebrow}>Pastor’s Kid EDITION 3</div>
          <h1 style={heroTitle}>A blessing, not a burden.</h1>
          <p style={heroText}>
            PK means Pastor’s Kid: a story of faith, family, leadership, and spiritual heritage. This space is designed to feel warm, modern, and worthy of the calling it represents.
          </p>

          <div style={chipRow}>
            {homeMessages.map((message) => (
              <span key={message} style={messageChip}>{message}</span>
            ))}
          </div>

          <div style={ctaRow}>
            <Link to="/register" style={primaryButton}>Start Registration</Link>
            <a href="#qr" style={secondaryButton}>Scan QR for quick access</a>
          </div>
        </div>

        <div style={heroPanel}>
          <div style={heroPanelGlow} />
          <p style={panelLabel}>What PK stands for</p>
          <div style={panelDefinition}>Pastor’s Kid</div>
          <p style={panelBody}>
            A child raised in ministry, learning service, endurance, and grace from a young age.
          </p>
          <div style={statsRow}>
            <Stat label="Identity" value="Purposeful" />
            <Stat label="Culture" value="Community" />
            <Stat label="Legacy" value="Generational" />
          </div>
        </div>
      </section>

      <section style={gallerySection}>
        <div style={sectionHeader}>
          <p style={sectionKicker}>Visual mood</p>
          <h2 style={sectionTitle}>Moments that tell a PK story.</h2>
        </div>

        <div style={galleryGrid}>
          {imageSet.map((image, index) => (
            <figure key={image} style={galleryCard}>
              <img src={`/${encodeURI(image)}`} alt={`Pastor's Kid inspiration ${index + 1}`} style={galleryImage} />
              <figcaption style={galleryCaption}>{storyFrameLabels[index] || `PK Frame ${index + 1}`}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="qr" style={qrSection}>
        <div>
          <p style={sectionKicker}>Registration access</p>
          <h2 style={sectionTitle}>Scan the QR code or tap the button to begin.</h2>
          {/*<p style={heroText}>
            Keep this code on posters, slides, or screens so people can reach registration quickly without asking for the link.
          </p>*/}
        </div>

        <div style={qrCard}>
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(registrationUrl)}`}
            alt="Registration QR code"
            style={qrImage}
          />
          <Link to="/register" style={primaryButton}>Go to registration</Link>
        </div>
      </section>
    </div>
  )
}

const Stat = ({ label, value }) => (
  <div style={statCard}>
    <span style={statLabel}>{label}</span>
    <strong style={statValue}>{value}</strong>
  </div>
)

const pageShell = {
  maxWidth: '1280px',
  margin: '0 auto',
  padding: '2rem 1.25rem 4rem'
}

const heroGrid = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.95fr)',
  gap: '1.5rem',
  alignItems: 'stretch',
  minHeight: '78vh'
}

const eyebrow = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.55rem 0.9rem',
  borderRadius: '999px',
  background: 'rgba(255,255,255,0.5)',
  border: '1px solid rgba(124,92,34,0.14)',
  color: 'var(--gold-deep)',
  fontWeight: 800,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  fontSize: '0.78rem'
}

const heroTitle = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(3.5rem, 8vw, 6.6rem)',
  lineHeight: 0.92,
  margin: '1rem 0 1.25rem',
  maxWidth: '10ch'
}

const heroText = {
  fontSize: '1.06rem',
  lineHeight: 1.8,
  color: 'var(--muted)',
  maxWidth: '62ch'
}

const chipRow = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.75rem',
  margin: '1.5rem 0'
}

const messageChip = {
  padding: '0.8rem 1rem',
  borderRadius: '999px',
  background: 'rgba(255,255,255,0.68)',
  border: '1px solid var(--line)',
  color: '#3d332b',
  fontWeight: 700,
  boxShadow: '0 12px 26px rgba(96, 72, 44, 0.08)'
}

const ctaRow = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.85rem',
  marginTop: '1.75rem'
}

const primaryButton = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0.95rem 1.3rem',
  borderRadius: '999px',
  background: 'linear-gradient(135deg, #b88938, #7c5c22)',
  color: 'white',
  textDecoration: 'none',
  fontWeight: 800,
  boxShadow: '0 16px 36px rgba(124,92,34,0.28)'
}

const secondaryButton = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0.95rem 1.3rem',
  borderRadius: '999px',
  background: 'rgba(255,255,255,0.58)',
  color: 'var(--text)',
  textDecoration: 'none',
  fontWeight: 800,
  border: '1px solid var(--line)'
}

const heroPanel = {
  position: 'relative',
  overflow: 'hidden',
  borderRadius: '32px',
  padding: '2.5rem 2rem',
  background: 'linear-gradient(160deg, rgba(244,224,205,0.98), rgba(224,198,168,0.95))',
  color: '#6f4120',
  boxShadow: 'var(--shadow)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '0.9rem'
}

const heroPanelGlow = {
  position: 'absolute',
  inset: '-10% auto auto -18%',
  width: '18rem',
  height: '18rem',
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(184,137,56,0.22), transparent 65%)',
  filter: 'blur(10px)'
}

const panelLabel = {
  position: 'relative',
  zIndex: 1,
  color: '#7a4e2a',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  fontSize: '0.78rem',
  fontWeight: 800
}

const panelDefinition = {
  position: 'relative',
  zIndex: 1,
  marginTop: '0.75rem',
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(3rem, 7vw, 5rem)',
  lineHeight: 0.95,
  color: '#5c3417'
}

const panelBody = {
  position: 'relative',
  zIndex: 1,
  marginTop: '1rem',
  color: '#6f4120',
  lineHeight: 1.8,
  maxWidth: '36ch'
}

const statsRow = {
  position: 'relative',
  zIndex: 1,
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '0.75rem',
  marginTop: '1.5rem'
}

const statCard = {
  padding: '1rem',
  borderRadius: '20px',
  background: 'rgba(255,255,255,0.18)',
  border: '1px solid rgba(122,78,42,0.14)'
}

const statLabel = {
  display: 'block',
  color: '#8a5a34',
  fontSize: '0.78rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: '0.25rem'
}

const statValue = {
  fontSize: '1rem',
  fontWeight: 800
}

const sectionHeader = {
  marginBottom: '1.25rem'
}

const sectionKicker = {
  color: 'var(--gold-deep)',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  fontWeight: 800,
  fontSize: '0.78rem',
  marginBottom: '0.5rem'
}

const sectionTitle = {
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 'clamp(2rem, 3.8vw, 3rem)',
  lineHeight: 1.02,
  maxWidth: 'none',
  whiteSpace: 'nowrap'
}

const gallerySection = {
  paddingTop: '3.5rem'
}

const galleryGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: '1rem'
}

const galleryCard = {
  position: 'relative',
  overflow: 'hidden',
  borderRadius: '24px',
  background: '#1f1a17',
  minHeight: '220px',
  boxShadow: '0 18px 44px rgba(52, 37, 23, 0.18)'
}

const galleryImage = {
  width: '100%',
  height: '100%',
  minHeight: '220px',
  objectFit: 'cover',
  opacity: 0.9
}

const galleryCaption = {
  position: 'absolute',
  inset: 'auto 0 0 0',
  padding: '0.9rem 1rem',
  background: 'linear-gradient(180deg, transparent, rgba(17, 13, 9, 0.82))',
  color: 'white',
  fontWeight: 700
}

const qrSection = {
  marginTop: '3.5rem',
  padding: '1.5rem',
  borderRadius: '32px',
  background: 'var(--surface-strong)',
  border: '1px solid rgba(98,74,52,0.12)',
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gap: '1.5rem',
  alignItems: 'center',
  boxShadow: 'var(--shadow)'
}

const qrCard = {
  display: 'grid',
  gap: '1rem',
  justifyItems: 'center',
  padding: '1rem 1.25rem',
  borderRadius: '24px',
  background: 'rgba(244,220,195,0.35)',
  border: '1px solid rgba(124,92,34,0.12)'
}

const qrImage = {
  width: '240px',
  height: '240px',
  padding: '0.8rem',
  background: 'white',
  borderRadius: '20px',
  boxShadow: '0 16px 32px rgba(124,92,34,0.12)'
}

export default Home