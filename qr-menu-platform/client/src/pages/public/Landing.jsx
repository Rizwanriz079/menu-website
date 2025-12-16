import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../../components/layout/Navbar';
import Button from '../../components/common/Button';
import { FiUpload, FiShare2, FiSmartphone, FiBarChart2 } from 'react-icons/fi';

const Landing = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: FiUpload,
      title: 'Upload Menus',
      description: 'Upload your menu as images or PDF files. Multiple menus supported.'
    },
    {
      icon: FiShare2,
      title: 'Social Links',
      description: 'Add your WhatsApp, Instagram, Facebook, TikTok, and YouTube links.'
    },
    {
      icon: FiSmartphone,
      title: 'QR Code',
      description: 'Auto-generated QR code for customers to scan and view your menu.'
    },
    {
      icon: FiBarChart2,
      title: 'Analytics',
      description: 'Track how many customers scan your QR code.'
    }
  ];

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      <Navbar />

      {/* Hero Section with Animation */}
      <section className="pt-20 pb-32 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1
            className={`text-5xl md:text-6xl font-bold text-gray-900 mb-6 transition-all duration-1000 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Digital Menu with
            <span className="text-primary-600"> QR Code</span>
          </h1>
          <p
            className={`text-xl text-gray-600 mb-8 max-w-2xl mx-auto transition-all duration-1000 delay-200 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Create a beautiful digital menu for your restaurant or cafe.
            Customers scan the QR code to view your menu and social links.
          </p>
          <div
            className={`flex gap-4 justify-center transition-all duration-1000 delay-400 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <Link to="/register">
              <Button size="lg" className="hover:scale-105 transition-transform">Get Started Free</Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg" className="hover:scale-105 transition-transform">Login</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section with Staggered Animation */}
      <section className="py-20 bg-gray-50 px-4">
        <div className="max-w-7xl mx-auto">
          <h2
            className={`text-3xl font-bold text-center text-gray-900 mb-12 transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Everything You Need
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-2 transition-all duration-300 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${600 + index * 100}ms` }}
              >
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works with Animation */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '1', title: 'Create Account', desc: 'Sign up and add your restaurant details' },
              { num: '2', title: 'Upload Menu', desc: 'Upload your menu images or PDF files' },
              { num: '3', title: 'Share QR Code', desc: 'Print or display your QR code for customers' }
            ].map((step, index) => (
              <div
                key={index}
                className={`text-center transition-all duration-700 hover:scale-105 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${1000 + index * 150}ms` }}
              >
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 animate-pulse">
                  {step.num}
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-200 px-4">
        <div className="max-w-7xl mx-auto text-center text-gray-600">
          <p>&copy; 2025 QR Menu Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
