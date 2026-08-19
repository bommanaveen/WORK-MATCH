import { useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AppRoutes } from './routes/AppRoutes';

function App() {
  const location = useLocation();
  const isPortal = /^\/(customer|worker|admin|my-bookings|bookings|booking|wallet|chat|notifications|profile|jobs\/create)(\/|$)/.test(location.pathname) && 
                   !/^\/workers(\/|$)/.test(location.pathname);

  return (
    <div className={`app-root ${isPortal ? 'portal-app-root' : ''}`}>
      <Header />
      <main className={`app-body ${isPortal ? 'portal-app-body' : 'public-app-body'}`}>
        <AppRoutes />
        {!isPortal && <Footer />}
      </main>
    </div>
  );
}

export default App;
