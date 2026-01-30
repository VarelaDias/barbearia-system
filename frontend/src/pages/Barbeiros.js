import React, { useEffect } from 'react';
import { barbeirosApi } from '../services/api';
import { useCrudOperations } from '../hooks';
import {
  Modal,
  ConfirmModal,
  LoadingState,
  ErrorState,
  PageHeader,
  FormField,
  FormFooter,
  DataTable,
  ActionButtons,
  StatusBadge,
} from '../components';
import { formatPhone } from '../utils/formatters';

// Configuration for the CRUD operations
const CRUD_CONFIG = {
  entityName: 'Barbeiro',
  entityNamePlural: 'barbeiros',
  initialFormData: {
    nome: '',
    telefone: '',
    email: '',
    especialidade: '',
    ativo: true,
  },
  mapEntityToForm: (barbeiro) => ({
    nome: barbeiro.nome,
    telefone: barbeiro.telefone,
    email: barbeiro.email,
    especialidade: barbeiro.especialidade || '',
    ativo: barbeiro.ativo,
  }),
};

// Table column definitions
const TABLE_COLUMNS = [
  { key: 'nome', header: 'Nome' },
  { key: 'telefone', header: 'Telefone', render: (item) => formatPhone(item.telefone) },
  { key: 'email', header: 'Email' },
  { key: 'especialidade', header: 'Especialidade', render: (item) => item.especialidade || '-' },
  { key: 'status', header: 'Status' },
  { key: 'acoes', header: 'Acoes' },
];

function Barbeiros() {
  const {
    items: barbeiros,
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
  } = useCrudOperations(barbeirosApi, CRUD_CONFIG);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  if (loading) {
    return <LoadingState message="Carregando barbeiros..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadItems} />;
  }

  return (
    <div className="main-content">
      <PageHeader
        title="Barbeiros"
        actionLabel="+ Novo Barbeiro"
        onAction={openNewModal}
      />

      <div className="table-container">
        <DataTable
          data={barbeiros}
          columns={TABLE_COLUMNS}
          ariaLabel="Lista de barbeiros"
          emptyState={{
            icon: '💈',
            message: 'Nenhum barbeiro cadastrado',
            hint: 'Clique em "Novo Barbeiro" para adicionar',
          }}
          renderRow={(barbeiro) => (
            <>
              <td data-label="Nome">{barbeiro.nome}</td>
              <td data-label="Telefone">{formatPhone(barbeiro.telefone)}</td>
              <td data-label="Email">{barbeiro.email}</td>
              <td data-label="Especialidade">{barbeiro.especialidade || '-'}</td>
              <td data-label="Status">
                <StatusBadge active={barbeiro.ativo} />
              </td>
              <ActionButtons>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => openEditModal(barbeiro)}
                  aria-label={`Editar barbeiro ${barbeiro.nome}`}
                >
                  Editar
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => confirmDelete(barbeiro.id)}
                  aria-label={`Excluir barbeiro ${barbeiro.nome}`}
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
        title={editingId ? 'Editar Barbeiro' : 'Novo Barbeiro'}
      >
        <form onSubmit={handleSubmit}>
          <FormField
            id="barbeiro-nome"
            label="Nome"
            value={formData.nome}
            onChange={(v) => handleFieldChange('nome', v)}
            required
          />
          <FormField
            id="barbeiro-telefone"
            label="Telefone"
            type="tel"
            value={formData.telefone}
            onChange={(v) => handleFieldChange('telefone', v)}
            required
            placeholder="(00) 00000-0000"
          />
          <FormField
            id="barbeiro-email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={(v) => handleFieldChange('email', v)}
            required
          />
          <FormField
            id="barbeiro-especialidade"
            label="Especialidade"
            value={formData.especialidade}
            onChange={(v) => handleFieldChange('especialidade', v)}
          />
          <FormField
            id="barbeiro-ativo"
            label="Ativo"
            type="checkbox"
            value={formData.ativo}
            onChange={(v) => handleFieldChange('ativo', v)}
          />
          <FormFooter onCancel={closeModal} saving={saving} />
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={cancelDelete}
        onConfirm={handleDelete}
        message="Tem certeza que deseja excluir este barbeiro?"
      />
    </div>
  );
}

export default Barbeiros;
