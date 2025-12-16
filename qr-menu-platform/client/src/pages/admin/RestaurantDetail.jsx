import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAdminRestaurantById, updateRestaurantStatus, deleteRestaurantAdmin, getAdminCustomFields } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { FiArrowLeft, FiExternalLink, FiTrash2, FiToggleLeft, FiToggleRight, FiFile } from 'react-icons/fi';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  return `${API_BASE}/${cleanPath}`;
};

const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [restRes, fieldsRes] = await Promise.all([
        getAdminRestaurantById(id),
        getAdminCustomFields()
      ]);
      setRestaurant(restRes.data);
      setCustomFields(fieldsRes.data);
    } catch (error) {
      toast.error('Failed to fetch restaurant');
      navigate('/admin/restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      await updateRestaurantStatus(id, { isActive: !restaurant.isActive });
      setRestaurant({ ...restaurant, isActive: !restaurant.isActive });
      toast.success(`Restaurant ${!restaurant.isActive ? 'activated' : 'deactivated'}`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${restaurant.name}"? This will also delete the owner account.`)) return;

    try {
      await deleteRestaurantAdmin(id);
      toast.success('Restaurant deleted');
      navigate('/admin/restaurants');
    } catch (error) {
      toast.error('Failed to delete restaurant');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!restaurant) return null;

  const customFieldValues = restaurant.customFieldValues || {};

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/admin/restaurants')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
          <p className="text-gray-600">Restaurant Details</p>
        </div>
        <div className="flex gap-2">
          <a
            href={`/menu/${restaurant.slug}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline">
              <FiExternalLink className="w-4 h-4" />
              View Menu
            </Button>
          </a>
          <Button
            variant={restaurant.isActive ? 'secondary' : 'primary'}
            onClick={handleToggleStatus}
          >
            {restaurant.isActive ? (
              <>
                <FiToggleLeft className="w-4 h-4" />
                Deactivate
              </>
            ) : (
              <>
                <FiToggleRight className="w-4 h-4" />
                Activate
              </>
            )}
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            <FiTrash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Basic Info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Info</h2>
          <div className="flex items-center gap-4 mb-6">
            {restaurant.logo ? (
              <img
                src={getFileUrl(restaurant.logo)}
                alt={restaurant.name}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-500">
                  {restaurant.name.charAt(0)}
                </span>
              </div>
            )}
            <div>
              <p className="font-semibold text-gray-900">{restaurant.name}</p>
              <p className="text-sm text-gray-500">/{restaurant.slug}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Status</p>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                restaurant.isActive
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {restaurant.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-500">Created</p>
              <p className="text-gray-900">{new Date(restaurant.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">QR Scans</p>
              <p className="text-gray-900">{restaurant.scanCount || restaurant.qrScans || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Menus</p>
              <p className="text-gray-900">{restaurant.menus?.length || 0}</p>
            </div>
          </div>
        </Card>

        {/* Owner Info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Owner Info</h2>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="text-gray-900">{restaurant.ownerId?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="text-gray-900">{restaurant.ownerId?.email || 'N/A'}</p>
            </div>
          </div>

          <h2 className="text-lg font-semibold text-gray-900 mb-4 mt-6">Social Links</h2>
          <div className="space-y-2">
            {Object.entries(restaurant.socialLinks || {}).map(([key, value]) => (
              value && (
                <div key={key} className="flex justify-between">
                  <span className="text-sm text-gray-500 capitalize">{key}</span>
                  <span className="text-sm text-gray-900 truncate max-w-[150px]">{value}</span>
                </div>
              )
            ))}
            {!Object.values(restaurant.socialLinks || {}).some(Boolean) && (
              <p className="text-sm text-gray-500">No social links added</p>
            )}
          </div>
        </Card>

        {/* Custom Fields */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
          {customFields.length === 0 ? (
            <p className="text-sm text-gray-500">No custom fields configured</p>
          ) : (
            <div className="space-y-4">
              {customFields.map((field) => {
                const value = customFieldValues[field.fieldName];
                return (
                  <div key={field._id}>
                    <p className="text-sm text-gray-500">{field.label}</p>
                    {field.fieldType === 'file' ? (
                      value ? (
                        <a
                          href={getFileUrl(value)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-primary-600 hover:underline text-sm"
                        >
                          <FiFile className="w-4 h-4" />
                          View File
                        </a>
                      ) : (
                        <p className="text-sm text-red-500">Not uploaded</p>
                      )
                    ) : field.fieldType === 'checkbox' ? (
                      <p className="text-gray-900">{value === 'true' ? 'Yes' : 'No'}</p>
                    ) : (
                      <p className="text-gray-900">{value || <span className="text-gray-400">Not provided</span>}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Menus */}
      <Card className="p-6 mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Menus</h2>
        {restaurant.menus?.length > 0 ? (
          <div className="grid md:grid-cols-4 gap-4">
            {restaurant.menus.map((menu) => (
              <div key={menu._id} className="border rounded-lg overflow-hidden">
                <div className="aspect-[4/3] bg-gray-100">
                  {menu.type === 'pdf' ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiFile className="w-12 h-12 text-gray-400" />
                    </div>
                  ) : (
                    <img
                      src={getFileUrl(menu.filePath)}
                      alt={menu.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-3">
                  <p className="font-medium text-gray-900 text-sm truncate">{menu.title}</p>
                  <p className="text-xs text-gray-500">{menu.type.toUpperCase()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No menus uploaded</p>
        )}
      </Card>
    </div>
  );
};

export default RestaurantDetail;
