import { useState, useEffect } from 'react';
import { getAdminCustomFields, createCustomField, updateCustomField, deleteCustomField, reorderCustomFields } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiMove, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';

const FormBuilder = () => {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [formData, setFormData] = useState({
    fieldName: '',
    label: '',
    description: '',
    fieldType: 'text',
    options: '',
    isRequired: false,
    maxLength: '',
    allowedFileTypes: 'pdf,jpg,png',
    maxFileSize: '10'
  });

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    try {
      const res = await getAdminCustomFields();
      setFields(res.data);
    } catch (error) {
      console.error('Failed to fetch fields');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fieldName: '',
      label: '',
      description: '',
      fieldType: 'text',
      options: '',
      isRequired: false,
      maxLength: '',
      allowedFileTypes: 'pdf,jpg,png',
      maxFileSize: '10'
    });
    setEditingField(null);
  };

  const openCreateModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (field) => {
    setEditingField(field);
    setFormData({
      fieldName: field.fieldName,
      label: field.label,
      description: field.description || '',
      fieldType: field.fieldType,
      options: field.options?.join(', ') || '',
      isRequired: field.isRequired,
      maxLength: field.validationRules?.maxLength?.toString() || '',
      allowedFileTypes: field.validationRules?.allowedFileTypes?.join(',') || 'pdf,jpg,png',
      maxFileSize: field.validationRules?.maxFileSize?.toString() || '10'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fieldData = {
      fieldName: formData.fieldName.replace(/\s+/g, '_').toLowerCase(),
      label: formData.label,
      description: formData.description,
      fieldType: formData.fieldType,
      isRequired: formData.isRequired,
      options: formData.fieldType === 'select' ? formData.options.split(',').map(o => o.trim()).filter(Boolean) : [],
      validationRules: {}
    };

    if (formData.fieldType === 'text' && formData.maxLength) {
      fieldData.validationRules.maxLength = parseInt(formData.maxLength);
    }
    if (formData.fieldType === 'file') {
      fieldData.validationRules.allowedFileTypes = formData.allowedFileTypes.split(',').map(t => t.trim());
      fieldData.validationRules.maxFileSize = parseInt(formData.maxFileSize);
    }

    try {
      if (editingField) {
        await updateCustomField(editingField._id, fieldData);
        toast.success('Field updated!');
      } else {
        await createCustomField(fieldData);
        toast.success('Field created!');
      }
      setModalOpen(false);
      resetForm();
      fetchFields();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save field');
    }
  };

  const handleToggleActive = async (field) => {
    try {
      await updateCustomField(field._id, { isActive: !field.isActive });
      fetchFields();
      toast.success(`Field ${!field.isActive ? 'activated' : 'deactivated'}`);
    } catch (error) {
      toast.error('Failed to update field');
    }
  };

  const handleDelete = async (field) => {
    if (!confirm(`Delete "${field.label}"? This cannot be undone.`)) return;

    try {
      await deleteCustomField(field._id);
      fetchFields();
      toast.success('Field deleted');
    } catch (error) {
      toast.error('Failed to delete field');
    }
  };

  const fieldTypeLabels = {
    text: 'Text Input',
    textarea: 'Text Area',
    file: 'File Upload',
    select: 'Dropdown',
    checkbox: 'Checkbox',
    date: 'Date Picker',
    url: 'URL Input'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Form Builder</h1>
          <p className="text-gray-600">Create custom fields for restaurant registration</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewOpen(true)}>
            <FiEye className="w-4 h-4" />
            Preview
          </Button>
          <Button onClick={openCreateModal}>
            <FiPlus className="w-4 h-4" />
            Add Field
          </Button>
        </div>
      </div>

      {/* Fields List */}
      <Card className="overflow-hidden">
        {fields.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-600 mb-4">No custom fields created yet</p>
            <Button onClick={openCreateModal}>
              <FiPlus className="w-4 h-4" />
              Create Your First Field
            </Button>
          </div>
        ) : (
          <div className="divide-y">
            {fields.map((field, index) => (
              <div key={field._id} className={`p-4 flex items-center gap-4 ${!field.isActive ? 'opacity-50' : ''}`}>
                <div className="text-gray-400 cursor-move">
                  <FiMove className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{field.label}</p>
                    {field.isRequired && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">Required</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {fieldTypeLabels[field.fieldType]} • {field.fieldName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(field)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title={field.isActive ? 'Deactivate' : 'Activate'}
                  >
                    {field.isActive ? (
                      <FiToggleRight className="w-5 h-5 text-green-500" />
                    ) : (
                      <FiToggleLeft className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <button
                    onClick={() => openEditModal(field)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <FiEdit2 className="w-5 h-5 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleDelete(field)}
                    className="p-2 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <FiTrash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); resetForm(); }}
        title={editingField ? 'Edit Field' : 'Add New Field'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Field Label"
            value={formData.label}
            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
            placeholder="e.g., Business Certificate"
            required
          />
          <Input
            label="Field Name (ID)"
            value={formData.fieldName}
            onChange={(e) => setFormData({ ...formData, fieldName: e.target.value })}
            placeholder="e.g., business_certificate"
            required
            disabled={!!editingField}
          />
          <Input
            label="Description (optional)"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Help text for restaurant owners"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
            <select
              value={formData.fieldType}
              onChange={(e) => setFormData({ ...formData, fieldType: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none"
            >
              {Object.entries(fieldTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {formData.fieldType === 'select' && (
            <Input
              label="Options (comma separated)"
              value={formData.options}
              onChange={(e) => setFormData({ ...formData, options: e.target.value })}
              placeholder="e.g., Restaurant, Cafe, Bar, Food Truck"
            />
          )}

          {formData.fieldType === 'text' && (
            <Input
              label="Max Length (optional)"
              type="number"
              value={formData.maxLength}
              onChange={(e) => setFormData({ ...formData, maxLength: e.target.value })}
              placeholder="e.g., 100"
            />
          )}

          {formData.fieldType === 'file' && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Allowed File Types"
                value={formData.allowedFileTypes}
                onChange={(e) => setFormData({ ...formData, allowedFileTypes: e.target.value })}
                placeholder="pdf,jpg,png"
              />
              <Input
                label="Max File Size (MB)"
                type="number"
                value={formData.maxFileSize}
                onChange={(e) => setFormData({ ...formData, maxFileSize: e.target.value })}
                placeholder="10"
              />
            </div>
          )}

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isRequired}
              onChange={(e) => setFormData({ ...formData, isRequired: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-gray-700">Required field</span>
          </label>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="secondary" onClick={() => { setModalOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button type="submit">
              {editingField ? 'Update Field' : 'Create Field'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Form Preview"
        size="lg"
      >
        <div className="space-y-4">
          {fields.filter(f => f.isActive).map((field) => (
            <div key={field._id}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
                {field.isRequired && <span className="text-red-500 ml-1">*</span>}
              </label>
              {field.description && (
                <p className="text-sm text-gray-500 mb-2">{field.description}</p>
              )}
              {field.fieldType === 'text' && (
                <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder={`Enter ${field.label.toLowerCase()}`} disabled />
              )}
              {field.fieldType === 'textarea' && (
                <textarea className="w-full px-4 py-2 border border-gray-300 rounded-lg" rows={3} disabled />
              )}
              {field.fieldType === 'select' && (
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg" disabled>
                  <option>Select {field.label.toLowerCase()}</option>
                  {field.options?.map((opt) => <option key={opt}>{opt}</option>)}
                </select>
              )}
              {field.fieldType === 'checkbox' && (
                <label className="flex items-center gap-2">
                  <input type="checkbox" disabled />
                  <span>Yes</span>
                </label>
              )}
              {field.fieldType === 'date' && (
                <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg" disabled />
              )}
              {field.fieldType === 'url' && (
                <input type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://..." disabled />
              )}
              {field.fieldType === 'file' && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <p className="text-sm text-gray-500">File upload area</p>
                </div>
              )}
            </div>
          ))}
          {fields.filter(f => f.isActive).length === 0 && (
            <p className="text-center text-gray-500 py-8">No active fields to preview</p>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default FormBuilder;
