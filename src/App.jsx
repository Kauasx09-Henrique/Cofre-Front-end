import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

const RotaProtegida = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" />;
};

function Layout() {
  const location = useLocation();
  const isLogin = location.pathname === '/';

  return (
    <>
      {!isLogin && <Header />}

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <RotaProtegida>
                <Dashboard />
              </RotaProtegida>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <>
      <ToastContainer />
      <Layout />
    </>
  );
}