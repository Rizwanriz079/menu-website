import { useState, useEffect, useCallback } from 'react';
import { getRestaurant, updateRestaurant, uploadLogo } from '../../services/api';
import { useDropzone } from 'react-dropzone';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { FiSave, FiUpload, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  return `${API_BASE}/${cleanPath}`;
};

const Settings = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    fetchRestaurant();
  }, []);

  const fetchRestaurant = async () => {
    try {
      const res = await getRestaurant();
      setRestaurant(res.data);
      setFormData({
        name: res.data.name || '',
        description: res.data.description || ''
      });
    } catch (error) {
      console.error('Failed to fetch restaurant');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateRestaurant(formData);
      toast.success('Settings saved!');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('logo', file);
      const res = await uploadLogo(formData);
      setRestaurant({ ...restaurant, logo: res.data.logo });
      toast.success('Logo uploaded!');
    } catch (error) {
      toast.error('Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  }, [restaurant]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 5 * 1024 * 1024,
    multiple: false
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your restaurant profile and preferences</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Logo Section */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Logo</h2>
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors
              ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}
              ${uploadingLogo ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <input {...getInputProps()} />
            {restaurant?.logo ? (
              <img
                src={getFileUrl(restaurant.logo)}
                alt="Restaurant logo"
                className="w-24 h-24 rounded-full object-cover mx-auto mb-4"
              />
            ) : (
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiUser className="w-10 h-10 text-gray-400" />
              </div>
            )}
            {uploadingLogo ? (
              <p className="text-sm text-gray-600">Uploading...</p>
            ) : (
              <>
                <p className="text-sm text-gray-600 font-medium">Click or drag to upload</p>
                <p className="text-xs text-gray-500 mt-1">JPG, PNG (max 5MB)</p>
              </>
            )}
          </div>
        </Card>

        {/* Profile Settings */}
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Profile</h2>
          <div className="space-y-4">
            <Input
              label="Restaurant Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter restaurant name"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description of your restaurant"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none transition-all"
              />
            </div>
            <div className="pt-4">
              <Button onClick={handleSave} loading={saving}>
                <FiSave className="w-4 h-4" />
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Info Section */}
      <Card className="p-6 mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Info</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-500">Menu URL Slug</p>
            <p className="font-medium text-gray-900">{restaurant?.slug}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Created</p>
            <p className="font-medium text-gray-900">
              {new Date(restaurant?.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              restaurant?.isActive
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {restaurant?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Settings;
