import { Link } from 'react-router-dom'

const Navbar = () => {
  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 20,
      backdropFilter: 'blur(18px)',
      background: 'rgba(34, 24, 18, 0.72)',
      borderBottom: '1px solid rgba(255,255,255,0.12)',
      color: 'white',
      boxShadow: '0 12px 40px rgba(33, 21, 10, 0.22)'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
        padding: '1rem 1.5rem'
      }}>
        <Link to="/" style={{
          color: 'white',
          textDecoration: 'none',
          fontWeight: '800',
          fontSize: '1.15rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase'
        }}>
          Pastor's Kid Family
        </Link>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/register">Register</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
        </div>
      </div>
    </nav>
  )
}

const NavLink = ({ to, children }) => (
  <Link
    to={to}
    style={{
      color: 'rgba(255,255,255,0.92)',
      textDecoration: 'none',
      padding: '0.7rem 1rem',
      borderRadius: '999px',
      border: '1px solid rgba(255,255,255,0.14)',
      background: 'rgba(255,255,255,0.05)',
      fontWeight: '700',
      fontSize: '0.95rem'
    }}
  >
    {children}
  </Link>
)

export default Navbar