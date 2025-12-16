import { useState, useEffect, useCallback } from 'react';
import { getCustomFields, getRestaurant, updateCustomFieldValues, uploadCustomFile } from '../../services/api';
import { useDropzone } from 'react-dropzone';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { FiSave, FiUpload, FiFile, FiCheck, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CustomFields = () => {
  const [fields, setFields] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [fieldsRes, restaurantRes] = await Promise.all([
        getCustomFields(),
        getRestaurant()
      ]);
      setFields(fieldsRes.data);

      // Convert Map to object if needed
      const existingValues = restaurantRes.data.customFieldValues || {};
      const valuesObj = existingValues instanceof Map
        ? Object.fromEntries(existingValues)
        : existingValues;
      setValues(valuesObj);
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (fieldName, value) => {
    setValues({ ...values, [fieldName]: value });
  };

  const handleFileUpload = async (fieldName, file) => {
    setUploadingField(fieldName);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await uploadCustomFile(formData);
      setValues({ ...values, [fieldName]: res.data.filePath });
      toast.success('File uploaded!');
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateCustomFieldValues({ values });
      toast.success('Information saved!');
    } catch (error) {
      toast.error('Failed to save information');
    } finally {
      setSaving(false);
    }
  };

  const requiredFieldsFilled = fields
    .filter(f => f.isRequired)
    .every(f => values[f.fieldName]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Additional Information</h1>
          <p className="text-gray-600">Complete your restaurant profile</p>
        </div>
        <Card className="p-8 text-center">
          <FiCheck className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <p className="text-gray-600">No additional information required at this time.</p>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Additional Information</h1>
        <p className="text-gray-600">Complete your restaurant profile with the required documents</p>
      </div>

      {/* Status */}
      <Card className={`p-4 mb-6 ${requiredFieldsFilled ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
        <div className="flex items-center gap-3">
          {requiredFieldsFilled ? (
            <>
              <FiCheck className="w-5 h-5 text-green-600" />
              <span className="text-green-800 font-medium">All required fields completed</span>
            </>
          ) : (
            <>
              <FiAlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-800 font-medium">Please complete all required fields</span>
            </>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="space-y-6">
          {fields.map((field) => (
            <div key={field._id}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
                {field.isRequired && <span className="text-red-500 ml-1">*</span>}
              </label>
              {field.description && (
                <p className="text-sm text-gray-500 mb-2">{field.description}</p>
              )}

              {/* Text Input */}
              {field.fieldType === 'text' && (
                <Input
                  value={values[field.fieldName] || ''}
                  onChange={(e) => handleChange(field.fieldName, e.target.value)}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                />
              )}

              {/* Textarea */}
              {field.fieldType === 'textarea' && (
                <textarea
                  value={values[field.fieldName] || ''}
                  onChange={(e) => handleChange(field.fieldName, e.target.value)}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none"
                />
              )}

              {/* Select */}
              {field.fieldType === 'select' && (
                <select
                  value={values[field.fieldName] || ''}
                  onChange={(e) => handleChange(field.fieldName, e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none"
                >
                  <option value="">Select {field.label.toLowerCase()}</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              )}

              {/* Checkbox */}
              {field.fieldType === 'checkbox' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={values[field.fieldName] === 'true'}
                    onChange={(e) => handleChange(field.fieldName, e.target.checked ? 'true' : 'false')}
                    className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-gray-700">Yes</span>
                </label>
              )}

              {/* Date */}
              {field.fieldType === 'date' && (
                <Input
                  type="date"
                  value={values[field.fieldName] || ''}
                  onChange={(e) => handleChange(field.fieldName, e.target.value)}
                />
              )}

              {/* URL */}
              {field.fieldType === 'url' && (
                <Input
                  type="url"
                  value={values[field.fieldName] || ''}
                  onChange={(e) => handleChange(field.fieldName, e.target.value)}
                  placeholder="https://..."
                />
              )}

              {/* File Upload */}
              {field.fieldType === 'file' && (
                <FileUploadField
                  field={field}
                  value={values[field.fieldName]}
                  onUpload={(file) => handleFileUpload(field.fieldName, file)}
                  uploading={uploadingField === field.fieldName}
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t">
          <Button onClick={handleSave} loading={saving}>
            <FiSave className="w-4 h-4" />
            Save Information
          </Button>
        </div>
      </Card>
    </div>
  );
};

// File Upload Component
const FileUploadField = ({ field, value, onUpload, uploading }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles[0]) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'application/pdf': ['.pdf']
    },
    maxSize: (field.validationRules?.maxFileSize || 10) * 1024 * 1024,
    multiple: false
  });

  return (
    <div>
      {value ? (
        <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <FiFile className="w-8 h-8 text-green-600" />
          <div className="flex-1">
            <p className="font-medium text-green-800">File uploaded</p>
            <a
              href={`/${value}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-green-600 hover:underline"
            >
              View file
            </a>
          </div>
          <div {...getRootProps()}>
            <input {...getInputProps()} />
            <Button variant="outline" size="sm">
              Replace
            </Button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}
            ${uploading ? 'opacity-50 pointer-events-none' : ''}
          `}
        >
          <input {...getInputProps()} />
          <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          {uploading ? (
            <p className="text-sm text-gray-600">Uploading...</p>
          ) : (
            <>
              <p className="text-sm text-gray-600">Click or drag to upload</p>
              <p className="text-xs text-gray-500 mt-1">
                {field.validationRules?.allowedFileTypes?.join(', ').toUpperCase() || 'JPG, PNG, PDF'}
                {' '}(max {field.validationRules?.maxFileSize || 10}MB)
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomFields;
