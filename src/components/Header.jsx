import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import '../styles/header.css';
export default function Header() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        setIsAuthenticated(!!localStorage.getItem('token'));
    }, [pathname]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        navigate('/', { replace: true });
    };

    const goToDashboard = () => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    };

    return (
        <header className="app-header">
            <div className="header-content">

                <h1
                    className="logo"
                    onClick={goToDashboard}
                >
                    Cofre de Senhas
                </h1>

                {isAuthenticated && pathname !== '/' && (
                    <button
                        className="btn-logout"
                        onClick={handleLogout}
                        aria-label="Sair"
                    >
                        Sair
                    </button>
                )}

            </div>
        </header>
    );
}