import { useState, useCallback } from 'react';
import { useToast } from '../components/Toast';

/**
 * Custom hook that encapsulates common CRUD operations pattern.
 * Eliminates duplication across Barbeiros, Servicos, Clientes pages.
 *
 * @param {Object} api - API object with getAll, create, update, delete methods
 * @param {Object} config - Configuration for messages and initial form state
 */
export function useCrudOperations(api, config) {
  const {
    entityName,
    entityNamePlural,
    initialFormData,
    mapEntityToForm,
  } = config;

  const toast = useToast();

  // Data state
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Form state
  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Load all items
  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getAll();
      const data = response.data.results || response.data;
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      const errorMsg = err.message || `Erro ao carregar ${entityNamePlural}`;
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [api, entityNamePlural, toast]);

  // Reset form to initial state
  const resetForm = useCallback(() => {
    setFormData(initialFormData);
    setEditingId(null);
  }, [initialFormData]);

  // Open modal for new item
  const openNewModal = useCallback(() => {
    resetForm();
    setShowModal(true);
  }, [resetForm]);

  // Open modal for editing
  const openEditModal = useCallback((item) => {
    setFormData(mapEntityToForm(item));
    setEditingId(item.id);
    setShowModal(true);
  }, [mapEntityToForm]);

  // Close modal
  const closeModal = useCallback(() => {
    setShowModal(false);
  }, []);

  // Handle form field change
  const handleFieldChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        await api.update(editingId, formData);
        toast.success(`${entityName} atualizado com sucesso!`);
      } else {
        await api.create(formData);
        toast.success(`${entityName} cadastrado com sucesso!`);
      }
      setShowModal(false);
      resetForm();
      loadItems();
    } catch (err) {
      toast.error(err.message || `Erro ao salvar ${entityName.toLowerCase()}`);
    } finally {
      setSaving(false);
    }
  }, [api, editingId, formData, entityName, resetForm, loadItems, toast]);

  // Open delete confirmation
  const confirmDelete = useCallback((id) => {
    setDeleteId(id);
    setShowConfirm(true);
  }, []);

  // Cancel delete
  const cancelDelete = useCallback(() => {
    setShowConfirm(false);
    setDeleteId(null);
  }, []);

  // Execute delete
  const handleDelete = useCallback(async () => {
    try {
      await api.delete(deleteId);
      toast.success(`${entityName} excluido com sucesso!`);
      setShowConfirm(false);
      setDeleteId(null);
      loadItems();
    } catch (err) {
      toast.error(err.message || `Erro ao excluir ${entityName.toLowerCase()}`);
    }
  }, [api, deleteId, entityName, loadItems, toast]);

  return {
    // Data
    items,
    loading,
    error,

    // Modal state
    showModal,
    showConfirm,

    // Form state
    formData,
    editingId,
    saving,

    // Actions
    loadItems,
    openNewModal,
    openEditModal,
    closeModal,
    handleFieldChange,
    handleSubmit,
    confirmDelete,
    cancelDelete,
    handleDelete,
    resetForm,
    setFormData,
  };
}

export default useCrudOperations;
