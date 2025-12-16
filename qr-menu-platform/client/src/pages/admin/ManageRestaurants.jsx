import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminRestaurants, updateRestaurantStatus, deleteRestaurantAdmin } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { FiSearch, FiEye, FiToggleLeft, FiToggleRight, FiTrash2, FiExternalLink } from 'react-icons/fi';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';

const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  return `${API_BASE}/${cleanPath}`;
};

const ManageRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchRestaurants();
  }, [search, status, page]);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await getAdminRestaurants({ search, status, page, limit: 10 });
      setRestaurants(res.data.restaurants);
      setTotalPages(res.data.pages);
    } catch (error) {
      console.error('Failed to fetch restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await updateRestaurantStatus(id, { isActive: !currentStatus });
      toast.success(`Restaurant ${!currentStatus ? 'activated' : 'deactivated'}`);
      fetchRestaurants();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will also delete the owner account.`)) return;

    try {
      await deleteRestaurantAdmin(id);
      toast.success('Restaurant deleted');
      fetchRestaurants();
    } catch (error) {
      toast.error('Failed to delete restaurant');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manage Restaurants</h1>
        <p className="text-gray-600">View and manage all registered restaurants</p>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none"
              />
            </div>
          </div>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-500 outline-none"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </Card>

      {/* Restaurant List */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Restaurant</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Owner</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Menus</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Scans</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                  </td>
                </tr>
              ) : restaurants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No restaurants found
                  </td>
                </tr>
              ) : (
                restaurants.map((restaurant) => (
                  <tr key={restaurant._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {restaurant.logo ? (
                          <img
                            src={getFileUrl(restaurant.logo)}
                            alt={restaurant.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-gray-500 font-medium">
                              {restaurant.name.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{restaurant.name}</p>
                          <p className="text-sm text-gray-500">/{restaurant.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900">{restaurant.ownerId?.name || 'N/A'}</p>
                      <p className="text-sm text-gray-500">{restaurant.ownerId?.email || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-900">{restaurant.menus?.length || 0}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-900">{restaurant.qrScans || 0}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        restaurant.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {restaurant.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/admin/restaurants/${restaurant._id}`}>
                          <button className="p-2 hover:bg-gray-100 rounded-lg" title="View Details">
                            <FiEye className="w-4 h-4 text-gray-500" />
                          </button>
                        </Link>
                        <a
                          href={`/menu/${restaurant.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-gray-100 rounded-lg"
                          title="View Menu Page"
                        >
                          <FiExternalLink className="w-4 h-4 text-gray-500" />
                        </a>
                        <button
                          onClick={() => handleToggleStatus(restaurant._id, restaurant.isActive)}
                          className="p-2 hover:bg-gray-100 rounded-lg"
                          title={restaurant.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {restaurant.isActive ? (
                            <FiToggleRight className="w-4 h-4 text-green-500" />
                          ) : (
                            <FiToggleLeft className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(restaurant._id, restaurant.name)}
                          className="p-2 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <FiTrash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ManageRestaurants;
