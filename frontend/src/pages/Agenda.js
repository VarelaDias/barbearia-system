import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { agendamentosApi, clientesApi, barbeirosApi } from '../services/api';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import { formatCurrency, formatPhone, formatDate } from '../utils/formatters';

function Agenda() {
  const navigate = useNavigate();
  const [agenda, setAgenda] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataAtual, setDataAtual] = useState(new Date().toISOString().split('T')[0]);
  const [horaAtual, setHoraAtual] = useState('');

  // Modais de detalhes
  const [showClienteModal, setShowClienteModal] = useState(false);
  const [showBarbeiroModal, setShowBarbeiroModal] = useState(false);
  const [clienteDetalhe, setClienteDetalhe] = useState(null);
  const [barbeiroDetalhe, setBarbeiroDetalhe] = useState(null);
  const [loadingDetalhe, setLoadingDetalhe] = useState(false);

  const toast = useToast();
  const toastRef = useRef(toast);
  const abortControllerRef = useRef(null);

  // Manter ref do toast atualizado
  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const loadAgenda = useCallback(async (isAutoRefresh = false) => {
    // Cancelar requisicao anterior se existir
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      if (!isAutoRefresh) {
        setLoading(true);
      }
      setError(null);
      const response = await agendamentosApi.agenda(dataAtual);
      setAgenda(response.data);
      setHoraAtual(response.data.hora_atual);
    } catch (err) {
      // Ignorar erros de requisicao cancelada
      if (err.name === 'AbortError' || err.message === 'canceled') {
        return;
      }
      setError(err.message || 'Erro ao carregar agenda');
      toastRef.current.error('Erro ao carregar agenda');
    } finally {
      setLoading(false);
    }
  }, [dataAtual]);

  // Atualizar a cada 30 segundos
  useEffect(() => {
    loadAgenda();
    const interval = setInterval(() => {
      loadAgenda(true); // Auto refresh nao mostra loading
    }, 30000);
    return () => {
      clearInterval(interval);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [loadAgenda]);

  // Atualizar hora local a cada segundo
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setHoraAtual(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerCliente = async (clienteId) => {
    try {
      setLoadingDetalhe(true);
      setShowClienteModal(true);
      const response = await clientesApi.historico(clienteId);
      setClienteDetalhe(response.data);
    } catch (err) {
      toast.error('Erro ao carregar dados do cliente');
      setShowClienteModal(false);
    } finally {
      setLoadingDetalhe(false);
    }
  };

  const handleVerBarbeiro = async (barbeiroId) => {
    try {
      setLoadingDetalhe(true);
      setShowBarbeiroModal(true);
      const response = await barbeirosApi.getById(barbeiroId);
      setBarbeiroDetalhe(response.data);
    } catch (err) {
      toast.error('Erro ao carregar dados do barbeiro');
      setShowBarbeiroModal(false);
    } finally {
      setLoadingDetalhe(false);
    }
  };

  const formatHora = (dataHora) => {
    return new Date(dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const getInitials = (nome) => {
    return nome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getRandomColor = (id) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
    return colors[id % colors.length];
  };

  if (loading && !agenda) {
    return (
      <div className="main-content loading-page">
        <div className="loading-container" role="status" aria-label="Carregando agenda">
          <div className="loading-spinner"></div>
          <p className="loading-text">Carregando agenda...</p>
        </div>
      </div>
    );
  }

  if (error && !agenda) {
    return (
      <div className="main-content error-page">
        <div className="error-container">
          <div className="error-icon-small">⚠️</div>
          <p className="error-message">{error}</p>
          <button className="btn btn-primary" onClick={() => loadAgenda()}>
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const dataFormatada = new Date(dataAtual + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  return (
    <div className="main-content">
      <div className="page-header">
        <div>
          <h1>Agenda</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', textTransform: 'capitalize' }}>
            {dataFormatada}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="hora-atual" style={{
            background: 'var(--bg-card)',
            color: 'var(--gold-primary)',
            padding: '12px 24px',
            borderRadius: '12px',
            fontSize: '1.5rem',
            fontWeight: '600',
            fontFamily: 'monospace',
            border: '1px solid var(--border-color)'
          }}>
            {horaAtual}
          </div>
          <input
            type="date"
            className="form-control"
            value={dataAtual}
            onChange={(e) => setDataAtual(e.target.value)}
            style={{ width: '180px' }}
          />
        </div>
      </div>

      {/* Status dos Barbeiros */}
      <div className="barbeiros-status" style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {agenda?.barbeiros.map((barbeiro) => (
          <div
            key={barbeiro.id}
            onClick={() => handleVerBarbeiro(barbeiro.id)}
            style={{
              background: barbeiro.ocupado
                ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
                : 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
              border: barbeiro.ocupado ? '2px solid #f59e0b' : '2px solid #10b981',
              borderRadius: '12px',
              padding: '16px 20px',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              minWidth: '200px'
            }}
            className="barbeiro-card"
          >
            <div style={{
              width: '50px',
              height: '50px',
              flexShrink: 0,
              borderRadius: '50%',
              background: getRandomColor(barbeiro.id),
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '600',
              fontSize: '1rem'
            }}>
              {getInitials(barbeiro.nome)}
            </div>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-heading)' }}>{barbeiro.nome}</strong>
              <span style={{ fontSize: '0.875rem', color: barbeiro.ocupado ? '#b45309' : '#047857' }}>
                {barbeiro.ocupado ? 'Ocupado' : 'Disponível'}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="agenda-grid">
        {/* Lista de Agendamentos */}
        <div>
          {/* Em Andamento */}
          {agenda?.em_andamento.length > 0 && (
            <div className="agenda-section" style={{ marginBottom: '24px' }}>
              <h2 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#fff',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                padding: '12px 20px',
                borderRadius: '8px 8px 0 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span style={{ animation: 'pulse 2s infinite' }}>●</span>
                Atendimentos em Andamento ({agenda.em_andamento.length})
              </h2>
              <div className="table-container" style={{ borderRadius: '0 0 8px 8px', marginTop: 0 }}>
                <table role="table">
                  <thead>
                    <tr>
                      <th scope="col">Horario</th>
                      <th scope="col">Barbeiro</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Servico</th>
                      <th scope="col">Termino Est.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agenda.em_andamento.map((item) => (
                      <tr key={item.id} style={{ background: '#fef9c3' }}>
                        <td data-label="Horario">
                          <strong>{formatHora(item.data_hora)}</strong>
                        </td>
                        <td data-label="Barbeiro">
                          <div
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                            onClick={() => handleVerBarbeiro(item.barbeiro)}
                          >
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: getRandomColor(item.barbeiro),
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: '600'
                            }}>
                              {getInitials(item.barbeiro_nome)}
                            </div>
                            <span className="link-hover">{item.barbeiro_nome}</span>
                          </div>
                        </td>
                        <td data-label="Cliente">
                          <span
                            className="link-hover"
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleVerCliente(item.cliente)}
                          >
                            {item.cliente_nome}
                          </span>
                        </td>
                        <td data-label="Servico">{item.servico_nome}</td>
                        <td data-label="Termino">
                          <span style={{ color: '#b45309', fontWeight: '500' }}>
                            {item.hora_fim_estimada}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Proximos */}
          {agenda?.proximos.length > 0 && (
            <div className="agenda-section" style={{ marginBottom: '24px' }}>
              <h2 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#fff',
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                padding: '12px 20px',
                borderRadius: '8px 8px 0 0'
              }}>
                Proximos Atendimentos ({agenda.proximos.length})
              </h2>
              <div className="table-container" style={{ borderRadius: '0 0 8px 8px', marginTop: 0 }}>
                <table role="table">
                  <thead>
                    <tr>
                      <th scope="col">Horario</th>
                      <th scope="col">Barbeiro</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Servico</th>
                      <th scope="col">Duracao</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agenda.proximos.map((item) => (
                      <tr key={item.id}>
                        <td data-label="Horario">
                          <strong>{formatHora(item.data_hora)}</strong>
                        </td>
                        <td data-label="Barbeiro">
                          <div
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                            onClick={() => handleVerBarbeiro(item.barbeiro)}
                          >
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: getRandomColor(item.barbeiro),
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: '600'
                            }}>
                              {getInitials(item.barbeiro_nome)}
                            </div>
                            <span className="link-hover">{item.barbeiro_nome}</span>
                          </div>
                        </td>
                        <td data-label="Cliente">
                          <span
                            className="link-hover"
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleVerCliente(item.cliente)}
                          >
                            {item.cliente_nome}
                          </span>
                        </td>
                        <td data-label="Servico">{item.servico_nome}</td>
                        <td data-label="Duracao">{item.duracao} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Passados */}
          {agenda?.passados.length > 0 && (
            <div className="agenda-section">
              <h2 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#fff',
                background: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
                padding: '12px 20px',
                borderRadius: '8px 8px 0 0'
              }}>
                Atendimentos Concluidos ({agenda.passados.length})
              </h2>
              <div className="table-container" style={{ borderRadius: '0 0 8px 8px', marginTop: 0, opacity: 0.7 }}>
                <table role="table">
                  <thead>
                    <tr>
                      <th scope="col">Horario</th>
                      <th scope="col">Barbeiro</th>
                      <th scope="col">Cliente</th>
                      <th scope="col">Servico</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agenda.passados.map((item) => (
                      <tr key={item.id} style={{ color: 'var(--text-muted)' }}>
                        <td data-label="Horario">{formatHora(item.data_hora)}</td>
                        <td data-label="Barbeiro">{item.barbeiro_nome}</td>
                        <td data-label="Cliente">{item.cliente_nome}</td>
                        <td data-label="Servico">{item.servico_nome}</td>
                        <td data-label="Status">
                          <span className="status status-concluido">Concluido</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {agenda?.em_andamento.length === 0 && agenda?.proximos.length === 0 && agenda?.passados.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <p className="empty-state-message">Nenhum agendamento para este dia</p>
              <p className="empty-state-hint">Selecione outra data ou crie um novo agendamento</p>
            </div>
          )}
        </div>

        {/* Painel Lateral - Resumo */}
        <div className="agenda-sidebar">
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 4px 15px var(--shadow-color)',
            border: '1px solid var(--border-light)'
          }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--text-heading)' }}>Resumo do Dia</h3>

            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: `conic-gradient(#10b981 ${Math.min(Math.max(((agenda?.concluidos || 0) / (agenda?.total_dia || 1)) * 360, 0), 360)}deg, #e2e8f0 0deg)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background: 'var(--bg-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <strong style={{ fontSize: '1.5rem', color: '#10b981' }}>
                      {agenda?.total_dia > 0
                        ? Math.min(Math.round((agenda?.concluidos / agenda?.total_dia) * 100), 100)
                        : 0}%
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Concluidos</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'rgba(245, 158, 11, 0.15)',
                borderRadius: '8px',
                border: '1px solid rgba(245, 158, 11, 0.3)'
              }}>
                <span style={{ color: 'var(--text-primary)' }}>Em andamento</span>
                <strong style={{ color: '#f59e0b' }}>{agenda?.em_andamento.length || 0}</strong>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'rgba(59, 130, 246, 0.15)',
                borderRadius: '8px',
                border: '1px solid rgba(59, 130, 246, 0.3)'
              }}>
                <span style={{ color: 'var(--text-primary)' }}>Proximos</span>
                <strong style={{ color: '#3b82f6' }}>{agenda?.proximos.length || 0}</strong>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'rgba(16, 185, 129, 0.15)',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}>
                <span style={{ color: 'var(--text-primary)' }}>Concluidos</span>
                <strong style={{ color: '#10b981' }}>{agenda?.concluidos || 0}</strong>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'var(--bg-card-hover)',
                borderRadius: '8px',
                borderTop: '2px solid var(--border-color)'
              }}>
                <span style={{ color: 'var(--text-primary)' }}>Total do dia</span>
                <strong style={{ color: 'var(--text-heading)' }}>{agenda?.total_dia || 0}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detalhes Cliente */}
      <Modal
        isOpen={showClienteModal}
        onClose={() => { setShowClienteModal(false); setClienteDetalhe(null); }}
        title={clienteDetalhe ? `Cliente: ${clienteDetalhe.cliente.nome}` : 'Detalhes do Cliente'}
        size="medium"
      >
        {loadingDetalhe ? (
          <div className="loading-container" style={{ padding: '40px 0' }}>
            <div className="loading-spinner"></div>
            <p className="loading-text">Carregando...</p>
          </div>
        ) : clienteDetalhe ? (
          <div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              marginBottom: '20px'
            }}>
              <div>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Telefone</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{formatPhone(clienteDetalhe.cliente.telefone)}</p>
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Email</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{clienteDetalhe.cliente.email}</p>
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Cliente desde</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{formatDate(clienteDetalhe.cliente.criado_em)}</p>
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total de visitas</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{clienteDetalhe.total_atendimentos}</p>
              </div>
            </div>
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              padding: '16px',
              borderRadius: '8px',
              textAlign: 'center',
              border: '1px solid rgba(16, 185, 129, 0.2)'
            }}>
              <span style={{ color: 'var(--text-muted)' }}>Valor total gasto</span>
              <strong style={{ display: 'block', fontSize: '1.5rem', color: '#10b981' }}>
                {formatCurrency(clienteDetalhe.valor_total)}
              </strong>
            </div>
            <div className="modal-footer" style={{ marginTop: '20px', gap: '10px' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setShowClienteModal(false);
                  navigate('/clientes');
                }}
              >
                Ver Todos Clientes
              </button>
              <button className="btn btn-secondary" onClick={() => setShowClienteModal(false)}>
                Fechar
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Modal Detalhes Barbeiro */}
      <Modal
        isOpen={showBarbeiroModal}
        onClose={() => { setShowBarbeiroModal(false); setBarbeiroDetalhe(null); }}
        title={barbeiroDetalhe ? `Barbeiro: ${barbeiroDetalhe.nome}` : 'Detalhes do Barbeiro'}
        size="medium"
      >
        {loadingDetalhe ? (
          <div className="loading-container" style={{ padding: '40px 0' }}>
            <div className="loading-spinner"></div>
            <p className="loading-text">Carregando...</p>
          </div>
        ) : barbeiroDetalhe ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: getRandomColor(barbeiroDetalhe.id),
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: '600',
                margin: '0 auto 12px'
              }}>
                {getInitials(barbeiroDetalhe.nome)}
              </div>
              <h3 style={{ margin: 0, color: 'var(--text-heading)' }}>{barbeiroDetalhe.nome}</h3>
              <span style={{
                display: 'inline-block',
                marginTop: '8px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: barbeiroDetalhe.ativo ? '#d1fae5' : '#fee2e2',
                color: barbeiroDetalhe.ativo ? '#047857' : '#dc2626',
                fontSize: '0.875rem'
              }}>
                {barbeiroDetalhe.ativo ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px'
            }}>
              <div>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Telefone</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{formatPhone(barbeiroDetalhe.telefone)}</p>
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Email</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{barbeiroDetalhe.email}</p>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Especialidade</label>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{barbeiroDetalhe.especialidade || 'Nao informada'}</p>
              </div>
            </div>
            <div className="modal-footer" style={{ marginTop: '20px', gap: '10px' }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setShowBarbeiroModal(false);
                  navigate('/barbeiros');
                }}
              >
                Ver Todos Barbeiros
              </button>
              <button className="btn btn-secondary" onClick={() => setShowBarbeiroModal(false)}>
                Fechar
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default Agenda;
