import React, { useEffect, useState, useCallback } from 'react';
import { clientesApi } from '../services/api';
import { useCrudOperations } from '../hooks';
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
  DataTable,
  ActionButtons,
} from '../components';
import { formatDate, formatPhone, formatDateTime, formatCurrency } from '../utils/formatters';

// Configuration for the CRUD operations
const CRUD_CONFIG = {
  entityName: 'Cliente',
  entityNamePlural: 'clientes',
  initialFormData: {
    nome: '',
    telefone: '',
    email: '',
  },
  mapEntityToForm: (cliente) => ({
    nome: cliente.nome,
    telefone: cliente.telefone,
    email: cliente.email,
  }),
};

/**
 * Client history modal component.
 * Separated for better organization and potential reuse.
 */
function HistoricoModal({ isOpen, onClose, historico, loading }) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={historico ? `Historico - ${historico.cliente.nome}` : 'Historico do Cliente'}
      size="large"
    >
      {loading ? (
        <div className="loading-container" style={{ padding: '40px 0' }}>
          <div className="loading-spinner"></div>
          <p className="loading-text">Carregando historico...</p>
        </div>
      ) : historico ? (
        <div className="historico-content">
          {/* Summary Cards */}
          <div
            className="historico-summary"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              marginBottom: '24px',
              padding: '16px',
              background: 'var(--bg-card-hover)',
              borderRadius: '8px',
            }}
          >
            <div className="summary-item">
              <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Total de Atendimentos
              </span>
              <strong style={{ display: 'block', fontSize: '1.5rem', color: 'var(--text-heading)' }}>
                {historico.total_atendimentos}
              </strong>
            </div>
            <div className="summary-item">
              <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Valor Total Gasto</span>
              <strong style={{ display: 'block', fontSize: '1.5rem', color: '#16a34a' }}>
                {formatCurrency(historico.valor_total)}
              </strong>
            </div>
          </div>

          {/* History Table */}
          {historico.historico.length === 0 ? (
            <EmptyState
              icon="📋"
              message="Nenhum atendimento concluido"
              hint="Os atendimentos concluidos aparecerao aqui"
            />
          ) : (
            <div className="historico-list" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <table role="table" aria-label="Historico de atendimentos">
                <thead>
                  <tr>
                    <th scope="col">Data/Hora</th>
                    <th scope="col">Servico</th>
                    <th scope="col">Barbeiro</th>
                    <th scope="col">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.historico.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Data/Hora">{formatDateTime(item.data_hora)}</td>
                      <td data-label="Servico">{item.servico_nome}</td>
                      <td data-label="Barbeiro">{item.barbeiro_nome}</td>
                      <td data-label="Valor">{formatCurrency(item.servico_preco)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="modal-footer" style={{ marginTop: '24px' }}>
            <button className="btn btn-secondary" onClick={onClose}>
              Fechar
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function Clientes() {
  const toast = useToast();

  const {
    items: clientes,
    loading,
    error,
    showModal,
    showConfirm,
    formData,
    editingId,
    saving,
    loadItems,
    openNewModal,
    openEditModal,
    closeModal,
    handleFieldChange,
    handleSubmit,
    confirmDelete,
    cancelDelete,
    handleDelete,
  } = useCrudOperations(clientesApi, CRUD_CONFIG);

  // History modal state (specific to Clientes)
  const [showHistorico, setShowHistorico] = useState(false);
  const [historico, setHistorico] = useState(null);
  const [loadingHistorico, setLoadingHistorico] = useState(false);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleViewHistorico = useCallback(
    async (cliente) => {
      try {
        setLoadingHistorico(true);
        setShowHistorico(true);
        const response = await clientesApi.historico(cliente.id);
        setHistorico(response.data);
      } catch (err) {
        toast.error('Erro ao carregar historico do cliente');
        setShowHistorico(false);
      } finally {
        setLoadingHistorico(false);
      }
    },
    [toast]
  );

  const closeHistorico = useCallback(() => {
    setShowHistorico(false);
    setHistorico(null);
  }, []);

  if (loading) {
    return <LoadingState message="Carregando clientes..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadItems} />;
  }

  return (
    <div className="main-content">
      <PageHeader title="Clientes" actionLabel="+ Novo Cliente" onAction={openNewModal} />

      <div className="table-container">
        <DataTable
          data={clientes}
          ariaLabel="Lista de clientes"
          columns={[
            { key: 'nome', header: 'Nome' },
            { key: 'telefone', header: 'Telefone' },
            { key: 'email', header: 'Email' },
            { key: 'criado_em', header: 'Cliente desde' },
            { key: 'acoes', header: 'Acoes' },
          ]}
          emptyState={{
            icon: '👥',
            message: 'Nenhum cliente cadastrado',
            hint: 'Clique em "Novo Cliente" para adicionar',
          }}
          renderRow={(cliente) => (
            <>
              <td data-label="Nome">{cliente.nome}</td>
              <td data-label="Telefone">{formatPhone(cliente.telefone)}</td>
              <td data-label="Email">{cliente.email}</td>
              <td data-label="Cliente desde">{formatDate(cliente.criado_em)}</td>
              <ActionButtons>
                <button
                  className="btn btn-sm btn-info"
                  onClick={() => handleViewHistorico(cliente)}
                  aria-label={`Ver historico de ${cliente.nome}`}
                >
                  Historico
                </button>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => openEditModal(cliente)}
                  aria-label={`Editar cliente ${cliente.nome}`}
                >
                  Editar
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => confirmDelete(cliente.id)}
                  aria-label={`Excluir cliente ${cliente.nome}`}
                >
                  Excluir
                </button>
              </ActionButtons>
            </>
          )}
        />
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingId ? 'Editar Cliente' : 'Novo Cliente'}
      >
        <form onSubmit={handleSubmit}>
          <FormField
            id="cliente-nome"
            label="Nome"
            value={formData.nome}
            onChange={(v) => handleFieldChange('nome', v)}
            required
            autoComplete="name"
          />
          <FormField
            id="cliente-telefone"
            label="Telefone"
            type="tel"
            value={formData.telefone}
            onChange={(v) => handleFieldChange('telefone', v)}
            required
            autoComplete="tel"
            placeholder="(00) 00000-0000"
          />
          <FormField
            id="cliente-email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={(v) => handleFieldChange('email', v)}
            required
            autoComplete="email"
          />
          <FormFooter onCancel={closeModal} saving={saving} />
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={cancelDelete}
        onConfirm={handleDelete}
        message="Tem certeza que deseja excluir este cliente?"
      />

      {/* History Modal */}
      <HistoricoModal
        isOpen={showHistorico}
        onClose={closeHistorico}
        historico={historico}
        loading={loadingHistorico}
      />
    </div>
  );
}

export default Clientes;
