import { useState, useEffect } from 'react';
import { getAdminStats } from '../../services/api';
import Card from '../../components/common/Card';
import { FiUsers, FiGrid, FiEye, FiTrendingUp, FiCalendar } from 'react-icons/fi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await getAdminStats();
      setStats(res.data);
    } catch (error) {
      console.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Restaurants',
      value: stats?.totalRestaurants || 0,
      icon: FiUsers,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Restaurants',
      value: stats?.activeRestaurants || 0,
      icon: FiGrid,
      color: 'bg-green-500',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total QR Scans',
      value: stats?.totalScans || 0,
      icon: FiEye,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Today\'s Scans',
      value: stats?.todayScans || 0,
      icon: FiTrendingUp,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Platform overview and statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 text-${stat.color.replace('bg-', '')}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value.toLocaleString()}</p>
                  <p className="text-gray-600 text-sm">{stat.title}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Additional Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <FiCalendar className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">This Week</h2>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">QR Scans</span>
              <span className="font-semibold text-gray-900">{stats?.weekScans || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">New Registrations</span>
              <span className="font-semibold text-gray-900">{stats?.recentRegistrations || 0}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <FiCalendar className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">This Month</h2>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">QR Scans</span>
              <span className="font-semibold text-gray-900">{stats?.monthScans || 0}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <FiUsers className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">Users</h2>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Restaurant Owners</span>
              <span className="font-semibold text-gray-900">{stats?.totalUsers || 0}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
