import { useState, useEffect, useCallback } from 'react';
import { getMenus, uploadMenu, deleteMenu, updateMenu } from '../../services/api';
import { useDropzone } from 'react-dropzone';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { FiUpload, FiTrash2, FiEdit2, FiFile, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  return `${API_BASE}/${cleanPath}`;
};

const MenuManagement = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editModal, setEditModal] = useState({ open: false, menu: null });
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      const res = await getMenus();
      setMenus(res.data);
    } catch (error) {
      console.error('Failed to fetch menus');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    for (const file of acceptedFiles) {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append('menu', file);
        formData.append('title', file.name.replace(/\.[^/.]+$/, ''));

        await uploadMenu(formData);
        toast.success('Menu uploaded successfully!');
        fetchMenus();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Upload failed');
      } finally {
        setUploading(false);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'application/pdf': ['.pdf']
    },
    maxSize: 50 * 1024 * 1024 // 50MB
  });

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this menu?')) return;

    try {
      await deleteMenu(id);
      toast.success('Menu deleted');
      fetchMenus();
    } catch (error) {
      toast.error('Failed to delete menu');
    }
  };

  const handleEditOpen = (menu) => {
    setEditTitle(menu.title);
    setEditModal({ open: true, menu });
  };

  const handleEditSave = async () => {
    try {
      await updateMenu(editModal.menu._id, { title: editTitle });
      toast.success('Menu updated');
      setEditModal({ open: false, menu: null });
      fetchMenus();
    } catch (error) {
      toast.error('Failed to update menu');
    }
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
        <p className="text-gray-600">Upload and manage your menu images and PDFs</p>
      </div>

      {/* Upload Area */}
      <Card className="p-6 mb-8">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}
            ${uploading ? 'opacity-50 pointer-events-none' : ''}
          `}
        >
          <input {...getInputProps()} />
          <FiUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          {uploading ? (
            <p className="text-gray-600">Uploading...</p>
          ) : isDragActive ? (
            <p className="text-primary-600 font-medium">Drop the files here</p>
          ) : (
            <>
              <p className="text-gray-600 font-medium mb-1">Drag & drop menu files here</p>
              <p className="text-gray-500 text-sm">or click to browse</p>
              <p className="text-gray-400 text-xs mt-2">Supports: JPG, PNG, PDF (max 50MB)</p>
            </>
          )}
        </div>
      </Card>

      {/* Menu List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menus.map((menu) => (
          <Card key={menu._id} className="overflow-hidden">
            <div className="aspect-[4/3] bg-gray-100 relative">
              {menu.type === 'pdf' ? (
                <div className="w-full h-full flex items-center justify-center">
                  <FiFile className="w-16 h-16 text-gray-400" />
                </div>
              ) : (
                <img
                  src={getFileUrl(menu.filePath)}
                  alt={menu.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  menu.type === 'pdf' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {menu.type.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-medium text-gray-900 truncate">{menu.title}</h3>
              <p className="text-sm text-gray-500 mt-1">
                Uploaded {new Date(menu.uploadedAt).toLocaleDateString()}
              </p>
              <div className="flex gap-2 mt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditOpen(menu)}
                  className="flex-1"
                >
                  <FiEdit2 className="w-4 h-4" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(menu._id)}
                  className="flex-1 text-red-600 hover:bg-red-50"
                >
                  <FiTrash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {menus.length === 0 && (
          <div className="col-span-full text-center py-12">
            <FiImage className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No menus uploaded yet</p>
            <p className="text-gray-500 text-sm">Upload your first menu above</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, menu: null })}
        title="Edit Menu"
      >
        <div className="space-y-4">
          <Input
            label="Menu Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setEditModal({ open: false, menu: null })}>
              Cancel
            </Button>
            <Button onClick={handleEditSave}>
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MenuManagement;
