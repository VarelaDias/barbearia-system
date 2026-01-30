import React, { useEffect } from 'react';
import { servicosApi } from '../services/api';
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
import { formatCurrency } from '../utils/formatters';

// Configuration for the CRUD operations
const CRUD_CONFIG = {
  entityName: 'Servico',
  entityNamePlural: 'servicos',
  initialFormData: {
    nome: '',
    descricao: '',
    preco: '',
    duracao_minutos: 30,
    ativo: true,
  },
  mapEntityToForm: (servico) => ({
    nome: servico.nome,
    descricao: servico.descricao || '',
    preco: servico.preco,
    duracao_minutos: servico.duracao_minutos,
    ativo: servico.ativo,
  }),
};

function Servicos() {
  const {
    items: servicos,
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
  } = useCrudOperations(servicosApi, CRUD_CONFIG);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  if (loading) {
    return <LoadingState message="Carregando servicos..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadItems} />;
  }

  return (
    <div className="main-content">
      <PageHeader
        title="Servicos"
        actionLabel="+ Novo Servico"
        onAction={openNewModal}
      />

      <div className="table-container">
        <DataTable
          data={servicos}
          ariaLabel="Lista de servicos"
          columns={[
            { key: 'nome', header: 'Nome' },
            { key: 'descricao', header: 'Descricao' },
            { key: 'preco', header: 'Preco' },
            { key: 'duracao', header: 'Duracao' },
            { key: 'status', header: 'Status' },
            { key: 'acoes', header: 'Acoes' },
          ]}
          emptyState={{
            icon: '✂️',
            message: 'Nenhum servico cadastrado',
            hint: 'Clique em "Novo Servico" para adicionar',
          }}
          renderRow={(servico) => (
            <>
              <td data-label="Nome">{servico.nome}</td>
              <td data-label="Descricao">{servico.descricao || '-'}</td>
              <td data-label="Preco">{formatCurrency(servico.preco)}</td>
              <td data-label="Duracao">{servico.duracao_minutos} min</td>
              <td data-label="Status">
                <StatusBadge active={servico.ativo} />
              </td>
              <ActionButtons>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => openEditModal(servico)}
                  aria-label={`Editar servico ${servico.nome}`}
                >
                  Editar
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => confirmDelete(servico.id)}
                  aria-label={`Excluir servico ${servico.nome}`}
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
        title={editingId ? 'Editar Servico' : 'Novo Servico'}
      >
        <form onSubmit={handleSubmit}>
          <FormField
            id="servico-nome"
            label="Nome"
            value={formData.nome}
            onChange={(v) => handleFieldChange('nome', v)}
            required
          />
          <FormField
            id="servico-descricao"
            label="Descricao"
            type="textarea"
            value={formData.descricao}
            onChange={(v) => handleFieldChange('descricao', v)}
            rows={3}
          />
          <FormField
            id="servico-preco"
            label="Preco (R$)"
            type="number"
            value={formData.preco}
            onChange={(v) => handleFieldChange('preco', v)}
            required
            step="0.01"
            min="0.01"
          />
          <FormField
            id="servico-duracao"
            label="Duracao (minutos)"
            type="number"
            value={formData.duracao_minutos}
            onChange={(v) => handleFieldChange('duracao_minutos', v)}
            required
            min="1"
          />
          <FormField
            id="servico-ativo"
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
        message="Tem certeza que deseja excluir este servico?"
      />
    </div>
  );
}

export default Servicos;
