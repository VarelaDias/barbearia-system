import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { agendamentosApi, clientesApi, barbeirosApi, servicosApi } from '../services/api';
import { useToast } from '../components/Toast';
import {
  Modal,
  ConfirmModal,
  LoadingState,
  ErrorState,
  EmptyState,
  PageHeader,
  FormField,
  FormFooter,
  ActionButtons,
} from '../components';
import { formatDateTime, formatCurrency, getStatusConfig } from '../utils/formatters';

// Status options for the select field
const STATUS_OPTIONS = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'concluido', label: 'Concluido' },
  { value: 'cancelado', label: 'Cancelado' },
];

// Initial form state
const INITIAL_FORM_DATA = {
  cliente: '',
  barbeiro: '',
  servico: '',
  data_hora: '',
  status: 'pendente',
  observacoes: '',
};

/**
 * Appointment row component with status indicator.
 */
function AgendamentoRow({ agendamento, onEdit, onDelete, onConcluir }) {
  const statusConfig = getStatusConfig(agendamento.status);
  const canComplete = agendamento.status !== 'concluido' && agendamento.status !== 'cancelado';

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
      <td data-label="Obs">{agendamento.observacoes || '-'}</td>
      <ActionButtons>
        {canComplete && (
          <button
            className="btn btn-sm btn-success"
            onClick={() => onConcluir(agendamento)}
            aria-label={`Concluir agendamento de ${agendamento.cliente_nome}`}
          >
            Concluir
          </button>
        )}
        <button
          className="btn btn-sm btn-secondary"
          onClick={() => onEdit(agendamento)}
          aria-label={`Editar agendamento de ${agendamento.cliente_nome}`}
        >
          Editar
        </button>
        <button
          className="btn btn-sm btn-danger"
          onClick={() => onDelete(agendamento.id)}
          aria-label={`Excluir agendamento de ${agendamento.cliente_nome}`}
        >
          Excluir
        </button>
      </ActionButtons>
    </tr>
  );
}

function Agendamentos() {
  // Data state
  const [agendamentos, setAgendamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [barbeiros, setBarbeiros] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Form state
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const toast = useToast();

  // Load all required data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [agendRes, clientesRes, barbeirosRes, servicosRes] = await Promise.all([
        agendamentosApi.getAll(),
        clientesApi.getAll(),
        barbeirosApi.getAll(),
        servicosApi.getAll(),
      ]);

      // Handle pagination responses
      const extractData = (res) => {
        const data = res.data.results || res.data;
        return Array.isArray(data) ? data : [];
      };

      setAgendamentos(extractData(agendRes));
      setClientes(extractData(clientesRes));
      setBarbeiros(extractData(barbeirosRes));
      setServicos(extractData(servicosRes));
    } catch (err) {
      setError(err.message || 'Erro ao carregar dados');
      toast.error('Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Memoize active barbers and services for the form
  const activeBarbeiros = useMemo(
    () => barbeiros.filter((b) => b.ativo),
    [barbeiros]
  );

  const activeServicos = useMemo(
    () => servicos.filter((s) => s.ativo),
    [servicos]
  );

  // Form handlers
  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setEditingId(null);
  }, []);

  const openNewModal = useCallback(() => {
    resetForm();
    setShowModal(true);
  }, [resetForm]);

  const handleEdit = useCallback((agendamento) => {
    setFormData({
      cliente: agendamento.cliente,
      barbeiro: agendamento.barbeiro,
      servico: agendamento.servico,
      data_hora: agendamento.data_hora.slice(0, 16),
      status: agendamento.status,
      observacoes: agendamento.observacoes || '',
    });
    setEditingId(agendamento.id);
    setShowModal(true);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      try {
        setSaving(true);
        if (editingId) {
          await agendamentosApi.update(editingId, formData);
          toast.success('Agendamento atualizado com sucesso!');
        } else {
          await agendamentosApi.create(formData);
          toast.success('Agendamento criado com sucesso!');
        }
        setShowModal(false);
        resetForm();
        loadData();
      } catch (err) {
        toast.error(err.message || 'Erro ao salvar agendamento');
      } finally {
        setSaving(false);
      }
    },
    [editingId, formData, resetForm, loadData, toast]
  );

  // Delete handlers
  const confirmDelete = useCallback((id) => {
    setDeleteId(id);
    setShowConfirm(true);
  }, []);

  const cancelDelete = useCallback(() => {
    setShowConfirm(false);
    setDeleteId(null);
  }, []);

  const handleDelete = useCallback(async () => {
    try {
      await agendamentosApi.delete(deleteId);
      toast.success('Agendamento excluido com sucesso!');
      setShowConfirm(false);
      setDeleteId(null);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Erro ao excluir agendamento');
    }
  }, [deleteId, loadData, toast]);

  // Complete appointment
  const handleConcluir = useCallback(
    async (agendamento) => {
      try {
        await agendamentosApi.update(agendamento.id, { status: 'concluido' });
        toast.success('Agendamento concluido com sucesso!');
        loadData();
      } catch (err) {
        toast.error(err.message || 'Erro ao concluir agendamento');
      }
    },
    [loadData, toast]
  );

  if (loading) {
    return <LoadingState message="Carregando agendamentos..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  return (
    <div className="main-content">
      <PageHeader
        title="Agendamentos"
        actionLabel="+ Novo Agendamento"
        onAction={openNewModal}
      />

      <div className="table-container">
        {agendamentos.length === 0 ? (
          <EmptyState
            icon="📅"
            message="Nenhum agendamento cadastrado"
            hint='Clique em "Novo Agendamento" para adicionar'
          />
        ) : (
          <table role="table" aria-label="Lista de agendamentos">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Servico</th>
                <th scope="col">Barbeiro</th>
                <th scope="col">Data/Hora</th>
                <th scope="col">Status</th>
                <th scope="col">Observacoes</th>
                <th scope="col">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {agendamentos.map((agendamento) => (
                <AgendamentoRow
                  key={agendamento.id}
                  agendamento={agendamento}
                  onEdit={handleEdit}
                  onDelete={confirmDelete}
                  onConcluir={handleConcluir}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Editar Agendamento' : 'Novo Agendamento'}
        size="large"
      >
        <form onSubmit={handleSubmit}>
          <FormField
            id="agend-cliente"
            label="Cliente"
            type="select"
            value={formData.cliente}
            onChange={(v) => handleFieldChange('cliente', v)}
            required
          >
            <option value="">Selecione um cliente</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome}
              </option>
            ))}
          </FormField>

          <FormField
            id="agend-barbeiro"
            label="Barbeiro"
            type="select"
            value={formData.barbeiro}
            onChange={(v) => handleFieldChange('barbeiro', v)}
            required
          >
            <option value="">Selecione um barbeiro</option>
            {activeBarbeiros.map((barbeiro) => (
              <option key={barbeiro.id} value={barbeiro.id}>
                {barbeiro.nome}
              </option>
            ))}
          </FormField>

          <FormField
            id="agend-servico"
            label="Servico"
            type="select"
            value={formData.servico}
            onChange={(v) => handleFieldChange('servico', v)}
            required
          >
            <option value="">Selecione um servico</option>
            {activeServicos.map((servico) => (
              <option key={servico.id} value={servico.id}>
                {servico.nome} - {formatCurrency(servico.preco)}
              </option>
            ))}
          </FormField>

          <FormField
            id="agend-data"
            label="Data e Hora"
            type="datetime-local"
            value={formData.data_hora}
            onChange={(v) => handleFieldChange('data_hora', v)}
            required
          />

          <FormField
            id="agend-status"
            label="Status"
            type="select"
            value={formData.status}
            onChange={(v) => handleFieldChange('status', v)}
            options={STATUS_OPTIONS}
          />

          <FormField
            id="agend-obs"
            label="Observacoes"
            type="textarea"
            value={formData.observacoes}
            onChange={(v) => handleFieldChange('observacoes', v)}
            rows={3}
          />

          <FormFooter onCancel={() => setShowModal(false)} saving={saving} />
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={cancelDelete}
        onConfirm={handleDelete}
        message="Tem certeza que deseja excluir este agendamento?"
      />
    </div>
  );
}

export default Agendamentos;
