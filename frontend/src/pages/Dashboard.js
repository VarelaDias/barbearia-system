import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { agendamentosApi } from '../services/api';
import { useToast } from '../components/Toast';
import { LoadingState, ErrorState, EmptyState, PageHeader } from '../components';
import { formatCurrency, formatDateTime, getStatusConfig } from '../utils/formatters';

/**
 * Dashboard statistics card component.
 */
function StatCard({ icon, value, label, variant }) {
  return (
    <div className={`card card-stat ${variant}`}>
      <div className="icon" aria-hidden="true">{icon}</div>
      <h3>{value}</h3>
      <p>{label}</p>
    </div>
  );
}

/**
 * Appointment row component for the upcoming appointments table.
 */
function AppointmentRow({ agendamento }) {
  const statusConfig = getStatusConfig(agendamento.status);

  return (
    <tr>
      <td data-label="Cliente">{agendamento.cliente_nome}</td>
      <td data-label="Servico">{agendamento.servico_nome}</td>
      <td data-label="Barbeiro">{agendamento.barbeiro_nome}</td>
      <td data-label="Data/Hora">{formatDateTime(agendamento.data_hora)}</td>
      <td data-label="Status">
        <span className={`status status-${agendamento.status}`}>
          <span aria-hidden="true">{statusConfig.icon}</span>
          {' '}{statusConfig.label}
        </span>
      </td>
    </tr>
  );
}

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    agendamentos_hoje: 0,
    agendamentos_semana: 0,
    receita_mes: 0,
    total_clientes: 0,
    proximos_agendamentos: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await agendamentosApi.dashboard();
      setDashboard(response.data);
    } catch (err) {
      setError(err.message || 'Erro ao carregar dashboard');
      toast.error('Erro ao carregar dashboard');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Memoize the date string to prevent unnecessary recalculations
  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }, []);

  // Memoize stats cards configuration
  const statsCards = useMemo(
    () => [
      {
        icon: '📅',
        value: dashboard.agendamentos_hoje,
        label: 'Agendamentos Hoje',
        variant: 'blue',
      },
      {
        icon: '📆',
        value: dashboard.agendamentos_semana,
        label: 'Agendamentos na Semana',
        variant: 'green',
      },
      {
        icon: '💰',
        value: formatCurrency(dashboard.receita_mes),
        label: 'Receita do Mes',
        variant: 'orange',
      },
      {
        icon: '👥',
        value: dashboard.total_clientes,
        label: 'Total de Clientes',
        variant: 'purple',
      },
    ],
    [dashboard]
  );

  if (loading) {
    return <LoadingState message="Carregando dashboard..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  return (
    <div className="main-content">
      <PageHeader title="Dashboard" subtitle={formattedDate} />

      {/* Statistics Cards */}
      <div className="dashboard-cards" role="region" aria-label="Estatisticas">
        {statsCards.map((card, index) => (
          <StatCard key={index} {...card} />
        ))}
      </div>

      {/* Upcoming Appointments */}
      <div className="table-container">
        <div className="table-header">
          <h2>Proximos Agendamentos</h2>
        </div>

        {dashboard.proximos_agendamentos.length === 0 ? (
          <EmptyState
            icon="📅"
            message="Nenhum agendamento proximo"
            hint="Os proximos agendamentos aparecerao aqui"
          />
        ) : (
          <table role="table" aria-label="Proximos agendamentos">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Servico</th>
                <th scope="col">Barbeiro</th>
                <th scope="col">Data/Hora</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.proximos_agendamentos.map((agendamento) => (
                <AppointmentRow key={agendamento.id} agendamento={agendamento} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
