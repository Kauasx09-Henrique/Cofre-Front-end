import { useState, useEffect, useCallback } from 'react';
import { Shield, Zap, Plus, Copy, Trash2, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../security/api';
import '../styles/dashboard.css';

function passwordStrength(senha) {
    let score = 0;
    if (senha.length >= 12) score++;
    if (senha.length >= 16) score++;
    if (/[A-Z]/.test(senha)) score++;
    if (/[0-9]/.test(senha)) score++;
    if (/[^A-Za-z0-9]/.test(senha)) score++;
    return score;
}

function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function maskSenha(s) {
    return s.slice(0, 3) + '•'.repeat(Math.max(4, s.length - 3));
}

function Stat({ label, value, variant }) {
    return (
        <div className="stat-card">
            <span className="stat-label">{label}</span>
            <span className={`stat-value ${variant ? `stat-${variant}` : ''}`}>
                {value}
            </span>
        </div>
    );
}

function Input({ icon, ...props }) {
    return (
        <div className="input-wrap">
            <span className="input-ico">{icon}</span>
            <input className="dash-input" {...props} required />
        </div>
    );
}

function EmptyState() {
    return (
        <div className="empty-state">
            <Lock size={28} strokeWidth={1.5} />
            <p>Seu cofre está vazio.</p>
            <span>Adicione sua primeira senha acima.</span>
        </div>
    );
}

function SenhaItem({ item, copiedId, copiarSenha, deletarSenha }) {
    const sc = passwordStrength(item.senha);
    const dot = sc >= 4 ? '#1D9E75' : sc >= 3 ? '#EF9F27' : '#E24B4A';

    return (
        <li className="senha-item">
            <div className="senha-avatar">{getInitials(item.nomeApp)}</div>

            <div className="senha-info">
                <span className="senha-app">
                    {item.nomeApp}
                    <span className="strength-dot" style={{ background: dot }} />
                </span>
                <span className="senha-masked">{maskSenha(item.senha)}</span>
            </div>

            <div className="senha-actions">
                <button
                    className={`ico-btn ${copiedId === item.id ? 'ico-btn--copied' : ''}`}
                    onClick={() => copiarSenha(item)}
                >
                    <Copy size={14} />
                </button>

                <button
                    className="ico-btn ico-btn--danger"
                    onClick={() => deletarSenha(item.id)}
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </li>
    );
}

export default function Dashboard() {
    const [senhas, setSenhas] = useState([]);
    const [nomeApp, setNomeApp] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    const carregarSenhas = useCallback(async () => {
        try {
            const { data } = await api.get('/cofre');
            setSenhas(data);
        } catch {
            toast.error('Erro ao carregar o cofre.');
        }
    }, []);

    useEffect(() => {
        carregarSenhas();
    }, [carregarSenhas]);

    const gerarSenha = async () => {
        try {
            const { data } = await api.post('/cofre/gerar', { tamanho: 18 });
            setNovaSenha(data);
        } catch {
            toast.error('Erro ao gerar senha.');
        }
    };

    const salvarSenha = async (e) => {
        e.preventDefault();
        if (!nomeApp.trim() || !novaSenha.trim()) return;

        setIsLoading(true);
        try {
            await api.post('/cofre', { nomeApp: nomeApp.trim(), senha: novaSenha });
            toast.success('Senha salva no cofre!');
            setNomeApp('');
            setNovaSenha('');
            await carregarSenhas();
        } catch {
            toast.error('Erro ao salvar senha.');
        } finally {
            setIsLoading(false);
        }
    };

    const deletarSenha = async (id) => {
        try {
            await api.delete(`/cofre/${id}`);
            setSenhas(prev => prev.filter(s => s.id !== id));
            toast.success('Entrada removida.');
        } catch {
            toast.error('Erro ao remover entrada.');
        }
    };

    const copiarSenha = (item) => {
        navigator.clipboard.writeText(item.senha).then(() => {
            setCopiedId(item.id);
            setTimeout(() => setCopiedId(null), 1500);
        });
    };

    const strength = passwordStrength(novaSenha);
    const strongCount = senhas.filter(s => passwordStrength(s.senha) >= 4).length;
    const weakCount = senhas.filter(s => passwordStrength(s.senha) < 3).length;

    const strengthColor = ['#e4e4e7', '#E24B4A', '#E24B4A', '#EF9F27', '#1D9E75', '#0F6E56'];
    const strengthWidth = [0, 15, 30, 55, 78, 100];

    return (
        <div className="dash-wrapper">
            <div className="dash-page">

                <header className="dash-topbar">
                    <div className="dash-topbar-left">
                        <div className="dash-vault-icon">
                            <Shield size={18} strokeWidth={1.6} />
                        </div>
                        <div className="dash-title">
                            <h1>Meu cofre</h1>
                            <p>Senhas protegidas</p>
                        </div>
                    </div>
                    <span className="dash-badge">{senhas.length} itens</span>
                </header>

                <section className="dash-stats">
                    <Stat label="Total" value={senhas.length} />
                    <Stat label="Fortes" value={strongCount} variant="green" />
                    <Stat label="Fracas" value={weakCount} variant="red" />
                </section>

                <section className="dash-card">
                    <p className="card-section-title">Nova senha</p>

                    <form onSubmit={salvarSenha} noValidate>
                        <div className="form-row">
                            <Input
                                icon={<Lock size={14} />}
                                placeholder="App ou site"
                                value={nomeApp}
                                onChange={e => setNomeApp(e.target.value)}
                            />
                            <Input
                                icon={<Lock size={14} />}
                                placeholder="Senha"
                                value={novaSenha}
                                onChange={e => setNovaSenha(e.target.value)}
                            />
                        </div>

                        {novaSenha && (
                            <div className="strength-bar-wrap">
                                <div
                                    className="strength-bar"
                                    style={{
                                        width: `${strengthWidth[strength]}%`,
                                        background: strengthColor[strength],
                                    }}
                                />
                            </div>
                        )}

                        <div className="form-actions">
                            <button type="button" className="btn-gen" onClick={gerarSenha}>
                                <Zap size={14} />
                                Gerar
                            </button>

                            <button type="submit" className="btn-save" disabled={isLoading}>
                                {isLoading ? <span className="loader-sm" /> : <Plus size={15} />}
                                Salvar
                            </button>
                        </div>
                    </form>
                </section>

                <section className="dash-card">
                    <p className="card-section-title">Senhas</p>

                    {senhas.length === 0 ? (
                        <EmptyState />
                    ) : (
                        <ul className="senha-lista">
                            {senhas.map(item => (
                                <SenhaItem
                                    key={item.id}
                                    item={item}
                                    copiedId={copiedId}
                                    copiarSenha={copiarSenha}
                                    deletarSenha={deletarSenha}
                                />
                            ))}
                        </ul>
                    )}
                </section>

            </div>
        </div>
    );
}