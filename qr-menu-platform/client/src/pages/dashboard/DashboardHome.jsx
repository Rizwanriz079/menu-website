import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getRestaurant, createRestaurant, getQRCode } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { FiImage, FiLink, FiGrid, FiEye, FiDownload, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DashboardHome = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRestaurantName, setNewRestaurantName] = useState('');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await getRestaurant();
      setRestaurant(res.data);
      const qrRes = await getQRCode();
      setQrData(qrRes.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setShowCreateModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    if (!newRestaurantName.trim()) {
      toast.error('Please enter a restaurant name');
      return;
    }
    setCreating(true);
    try {
      const res = await createRestaurant({ name: newRestaurantName });
      setRestaurant(res.data);
      setShowCreateModal(false);
      toast.success('Restaurant created successfully!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create restaurant');
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadQR = () => {
    if (qrData?.qrDataUrl) {
      const link = document.createElement('a');
      link.href = qrData.qrDataUrl;
      link.download = `${restaurant?.slug || 'qrcode'}-qr.png`;
      link.click();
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
      {/* Create Restaurant Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {}}
        title="Create Your Restaurant"
      >
        <form onSubmit={handleCreateRestaurant}>
          <p className="text-gray-600 mb-4">
            Let's get started! Enter your restaurant or cafe name to create your digital menu.
          </p>
          <Input
            label="Restaurant Name"
            value={newRestaurantName}
            onChange={(e) => setNewRestaurantName(e.target.value)}
            placeholder="e.g., The Coffee House"
            required
          />
          <div className="mt-6">
            <Button type="submit" loading={creating} className="w-full">
              Create Restaurant
            </Button>
          </div>
        </form>
      </Modal>

      {restaurant && (
        <>
          {/* Inactive Account Warning */}
          {!restaurant.isActive && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiAlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-red-800 mb-1">Account Inactive</h3>
                  <p className="text-red-700">
                    Your restaurant account has been deactivated by the administrator.
                    Your menu is currently not visible to customers.
                  </p>
                  <p className="text-red-600 text-sm mt-2">
                    Please contact the admin at <span className="font-medium">admin@menuqr.com</span> for more information.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
            <p className="text-gray-600">Manage your digital menu and QR code</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FiImage className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{restaurant.menus?.length || 0}</p>
                  <p className="text-gray-600 text-sm">Menus</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FiLink className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {Object.values(restaurant.socialLinks || {}).filter(Boolean).length}
                  </p>
                  <p className="text-gray-600 text-sm">Social Links</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FiEye className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{restaurant.qrScans || 0}</p>
                  <p className="text-gray-600 text-sm">QR Scans</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FiGrid className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{restaurant.isActive ? 'Active' : 'Inactive'}</p>
                  <p className="text-gray-600 text-sm">Status</p>
                </div>
              </div>
            </Card>
          </div>

          {/* QR Code Section */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Your QR Code</h2>
              {qrData?.qrDataUrl ? (
                <div className="text-center">
                  <img
                    src={qrData.qrDataUrl}
                    alt="QR Code"
                    className="w-48 h-48 mx-auto mb-4 border-4 border-white shadow-lg rounded-lg"
                  />
                  <p className="text-sm text-gray-500 mb-4">
                    Scan to view: {qrData.menuUrl}
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button onClick={handleDownloadQR}>
                      <FiDownload className="w-4 h-4" />
                      Download
                    </Button>
                    <a
                      href={qrData.menuUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline">
                        <FiEye className="w-4 h-4" />
                        Preview
                      </Button>
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-gray-600">QR code not generated yet.</p>
              )}
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link to="/dashboard/menus" className="block">
                  <div className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <FiImage className="w-5 h-5 text-primary-600" />
                      <div>
                        <p className="font-medium text-gray-900">Upload Menu</p>
                        <p className="text-sm text-gray-600">Add menu images or PDFs</p>
                      </div>
                    </div>
                  </div>
                </Link>
                <Link to="/dashboard/links" className="block">
                  <div className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <FiLink className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-medium text-gray-900">Social Links</p>
                        <p className="text-sm text-gray-600">Connect your social media</p>
                      </div>
                    </div>
                  </div>
                </Link>
                <Link to="/dashboard/qr" className="block">
                  <div className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <FiGrid className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">QR Code</p>
                        <p className="text-sm text-gray-600">Download or regenerate</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardHome;
