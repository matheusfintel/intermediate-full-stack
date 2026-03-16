import { Link } from 'react-router-dom';

export default function Navigation() {
  return (
    <nav style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
      <Link to="/">Home</Link>
      <Link to="/report">Report</Link>
    </nav>
  );
}
