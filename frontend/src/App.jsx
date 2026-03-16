import Layout from './components/Layout.jsx';
import Navigation from './components/Navigation.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <Layout>
      <Navigation />
      <AppRoutes />
    </Layout>
  );
}
