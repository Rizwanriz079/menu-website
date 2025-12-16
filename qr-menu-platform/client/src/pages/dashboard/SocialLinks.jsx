import { useState, useEffect } from 'react';
import { getRestaurant, updateSocialLinks } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { FiInstagram, FiYoutube, FiGlobe, FiSave } from 'react-icons/fi';
import { FaWhatsapp, FaFacebook, FaTiktok } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SocialLinks = () => {
  const [links, setLinks] = useState({
    whatsapp: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    youtube: '',
    website: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRestaurant();
  }, []);

  const fetchRestaurant = async () => {
    try {
      const res = await getRestaurant();
      if (res.data.socialLinks) {
        setLinks(res.data.socialLinks);
      }
    } catch (error) {
      console.error('Failed to fetch restaurant');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setLinks({ ...links, [field]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSocialLinks(links);
      toast.success('Social links updated!');
    } catch (error) {
      toast.error('Failed to update social links');
    } finally {
      setSaving(false);
    }
  };

  const socialFields = [
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      icon: FaWhatsapp,
      color: 'text-green-500',
      placeholder: 'Your phone number (e.g., +1234567890)',
      hint: 'Include country code without spaces'
    },
    {
      key: 'instagram',
      label: 'Instagram',
      icon: FiInstagram,
      color: 'text-pink-500',
      placeholder: 'Username or full URL',
      hint: 'e.g., @yourrestaurant or https://instagram.com/yourrestaurant'
    },
    {
      key: 'facebook',
      label: 'Facebook',
      icon: FaFacebook,
      color: 'text-blue-600',
      placeholder: 'Page name or full URL',
      hint: 'e.g., yourrestaurant or https://facebook.com/yourrestaurant'
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      icon: FaTiktok,
      color: 'text-black',
      placeholder: 'Username or full URL',
      hint: 'e.g., @yourrestaurant or https://tiktok.com/@yourrestaurant'
    },
    {
      key: 'youtube',
      label: 'YouTube',
      icon: FiYoutube,
      color: 'text-red-600',
      placeholder: 'Channel URL',
      hint: 'e.g., https://youtube.com/@yourrestaurant'
    },
    {
      key: 'website',
      label: 'Website',
      icon: FiGlobe,
      color: 'text-gray-600',
      placeholder: 'Your website URL',
      hint: 'e.g., https://yourrestaurant.com'
    }
  ];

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
        <h1 className="text-2xl font-bold text-gray-900">Social Links</h1>
        <p className="text-gray-600">Connect your social media accounts so customers can follow you</p>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          {socialFields.map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.key}>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <Icon className={`w-5 h-5 ${field.color}`} />
                  {field.label}
                </label>
                <Input
                  value={links[field.key]}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                />
                <p className="text-xs text-gray-500 mt-1">{field.hint}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 pt-6 border-t">
          <Button onClick={handleSave} loading={saving}>
            <FiSave className="w-4 h-4" />
            Save Changes
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default SocialLinks;
