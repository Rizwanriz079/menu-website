import { useState, useEffect } from 'react';
import { getQRCode, regenerateQRCode, getRestaurant } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { FiDownload, FiRefreshCw, FiExternalLink, FiCopy } from 'react-icons/fi';
import toast from 'react-hot-toast';

const QRCode = () => {
  const [qrData, setQrData] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [qrRes, restRes] = await Promise.all([
        getQRCode(),
        getRestaurant()
      ]);
      setQrData(qrRes.data);
      setRestaurant(restRes.data);
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (qrData?.qrDataUrl) {
      const link = document.createElement('a');
      link.href = qrData.qrDataUrl;
      link.download = `${restaurant?.slug || 'qrcode'}-qr.png`;
      link.click();
      toast.success('QR Code downloaded!');
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await regenerateQRCode();
      setQrData(res.data);
      toast.success('QR Code regenerated!');
    } catch (error) {
      toast.error('Failed to regenerate QR code');
    } finally {
      setRegenerating(false);
    }
  };

  const handleCopyLink = () => {
    if (qrData?.menuUrl) {
      navigator.clipboard.writeText(qrData.menuUrl);
      toast.success('Link copied to clipboard!');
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
        <h1 className="text-2xl font-bold text-gray-900">Your QR Code</h1>
        <p className="text-gray-600">Download or print your QR code for customers to scan</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* QR Code Display */}
        <Card className="p-8 text-center">
          {qrData?.qrDataUrl ? (
            <>
              <div className="inline-block p-4 bg-white rounded-xl shadow-lg border-4 border-gray-100">
                <img
                  src={qrData.qrDataUrl}
                  alt="QR Code"
                  className="w-64 h-64"
                />
              </div>
              <p className="text-gray-600 mt-6 mb-2">Scan to view menu</p>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-lg">
                <span className="truncate max-w-xs">{qrData.menuUrl}</span>
                <button
                  onClick={handleCopyLink}
                  className="p-1 hover:bg-gray-200 rounded"
                  title="Copy link"
                >
                  <FiCopy className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <p className="text-gray-600">QR code not generated yet</p>
          )}
        </Card>

        {/* Actions */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Download Options</h2>
            <div className="space-y-3">
              <Button onClick={handleDownload} className="w-full justify-center">
                <FiDownload className="w-4 h-4" />
                Download PNG
              </Button>
              <a
                href={qrData?.menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="outline" className="w-full justify-center">
                  <FiExternalLink className="w-4 h-4" />
                  Preview Menu Page
                </Button>
              </a>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Regenerate QR Code</h2>
            <p className="text-gray-600 text-sm mb-4">
              If you need a new QR code, you can regenerate it. The URL will remain the same.
            </p>
            <Button
              variant="secondary"
              onClick={handleRegenerate}
              loading={regenerating}
              className="w-full justify-center"
            >
              <FiRefreshCw className="w-4 h-4" />
              Regenerate QR Code
            </Button>
          </Card>

          <Card className="p-6 bg-primary-50 border-primary-200">
            <h2 className="text-lg font-semibold text-primary-900 mb-2">Tips for Best Results</h2>
            <ul className="text-sm text-primary-800 space-y-2">
              <li>• Print at least 2x2 inches for easy scanning</li>
              <li>• Place at eye level on tables or walls</li>
              <li>• Ensure good lighting for camera scanning</li>
              <li>• Consider laminating to protect from spills</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default QRCode;
