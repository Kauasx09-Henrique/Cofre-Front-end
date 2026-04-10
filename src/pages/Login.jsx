import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Mail, Lock, User, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import api from '../security/api';
import '../styleS/Login.css';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [nome, setNome] = useState('');
    const [showSenha, setShowSenha] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleModeToggle = () => {
        setIsLogin(prev => !prev);
        setNome('');
        setSenha('');
        setShowSenha(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const endpoint = isLogin ? '/usuarios/login' : '/usuarios';
        const payload = isLogin ? { email, senha } : { nome, email, senha };

        try {
            const response = await api.post(endpoint, payload);

            if (isLogin) {
                localStorage.setItem('token', response.data);
                toast.success('Acesso liberado!');
                navigate('/dashboard');
            } else {
                toast.success('Conta criada com sucesso!');
                handleModeToggle();
            }
        } catch (error) {
            const msg = error?.response?.data?.message || 'Erro ao processar requisição.';
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-card">

                <div className="login-header">
                    <div className="icon-badge">
                        <ShieldCheck size={26} strokeWidth={1.75} />
                    </div>
                    <h2>{isLogin ? 'Bem-vindo de volta' : 'Criar nova conta'}</h2>
                    <p>{isLogin ? 'Acesse seu cofre de senhas' : 'Proteja suas informações'}</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form" noValidate>
                    <div className="form-fields">
                        {!isLogin && (
                            <div className="input-group slide-down">
                                <User className="input-icon" size={17} />
                                <input
                                    type="text"
                                    placeholder="Seu nome completo"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required={!isLogin}
                                    autoComplete="name"
                                    className="login-input"
                                />
                            </div>
                        )}

                        <div className="input-group">
                            <Mail className="input-icon" size={17} />
                            <input
                                type="email"
                                placeholder="nome@exemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                                className="login-input"
                            />
                        </div>

                        <div className="input-group">
                            <Lock className="input-icon" size={17} />
                            <input
                                type={showSenha ? 'text' : 'password'}
                                placeholder="Senha mestra"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                required
                                autoComplete={isLogin ? 'current-password' : 'new-password'}
                                className="login-input"
                            />
                            <button
                                type="button"
                                className="eye-btn"
                                onClick={() => setShowSenha(v => !v)}
                                aria-label={showSenha ? 'Ocultar senha' : 'Mostrar senha'}
                            >
                                {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="submit-btn" disabled={isLoading}>
                        {isLoading ? (
                            <span className="loader" role="status" aria-label="Carregando" />
                        ) : (
                            <>
                                {isLogin ? 'Entrar no sistema' : 'Criar minha conta'}
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>
                </form>

                <div className="login-footer">
                    <button type="button" className="switch-btn" onClick={handleModeToggle}>
                        {isLogin ? 'Não tem uma conta? ' : 'Já possui conta? '}
                        <span>{isLogin ? 'Cadastre-se' : 'Faça login'}</span>
                    </button>
                </div>

            </div>
        </div>
    );
}