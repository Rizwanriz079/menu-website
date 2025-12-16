import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getPublicRestaurant, recordScan } from '../../services/api';
import { FiInstagram, FiYoutube, FiGlobe, FiChevronLeft, FiChevronRight, FiShare2, FiX } from 'react-icons/fi';
import { FaWhatsapp, FaFacebook, FaTiktok } from 'react-icons/fa';
import { HiMenuAlt3 } from 'react-icons/hi';
import { Document, Page, pdfjs } from 'react-pdf';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const API_BASE = 'http://localhost:5000';

const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  return `${API_BASE}/${cleanPath}`;
};

// PDF Viewer Component with smooth sliding swipe
const PDFViewer = ({ fileUrl }) => {
  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageWidth, setPageWidth] = useState(300);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [slideDirection, setSlideDirection] = useState(null); // 'left' or 'right' for animation
  const containerRef = useRef(null);
  const touchStartX = useRef(0);
  const touchCurrentX = useRef(0);

  // Handle responsive width
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setPageWidth(containerRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setPdfLoading(false);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setSlideDirection('right');
      setTimeout(() => {
        setCurrentPage(prev => prev - 1);
        setSlideDirection(null);
      }, 200);
    }
  };

  const goToNextPage = () => {
    if (currentPage < numPages) {
      setSlideDirection('left');
      setTimeout(() => {
        setCurrentPage(prev => prev + 1);
        setSlideDirection(null);
      }, 200);
    }
  };

  // Touch handlers for smooth sliding swipe
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchCurrentX.current = e.touches[0].clientX;
    setIsDragging(true);
    setSlideDirection(null);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    touchCurrentX.current = e.touches[0].clientX;
    const diff = touchCurrentX.current - touchStartX.current;

    // Limit drag at boundaries
    if ((currentPage === 1 && diff > 0) || (currentPage === numPages && diff < 0)) {
      setDragOffset(diff * 0.3); // Resistance at boundaries
    } else {
      setDragOffset(diff);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    const swipeThreshold = pageWidth * 0.2; // 20% of page width
    const diff = touchCurrentX.current - touchStartX.current;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff < 0 && currentPage < numPages) {
        // Swiped left - next page
        setSlideDirection('left');
        setTimeout(() => {
          setCurrentPage(prev => prev + 1);
          setDragOffset(0);
          setSlideDirection(null);
        }, 200);
      } else if (diff > 0 && currentPage > 1) {
        // Swiped right - prev page
        setSlideDirection('right');
        setTimeout(() => {
          setCurrentPage(prev => prev - 1);
          setDragOffset(0);
          setSlideDirection(null);
        }, 200);
      } else {
        // Snap back
        setDragOffset(0);
      }
    } else {
      // Snap back
      setDragOffset(0);
    }
  };

  // Calculate transform based on drag and animation
  const getTransformStyle = () => {
    if (slideDirection === 'left') {
      return { transform: `translateX(-100%)`, transition: 'transform 0.2s ease-out' };
    }
    if (slideDirection === 'right') {
      return { transform: `translateX(100%)`, transition: 'transform 0.2s ease-out' };
    }
    if (isDragging) {
      return { transform: `translateX(${dragOffset}px)`, transition: 'none' };
    }
    return { transform: `translateX(${dragOffset}px)`, transition: 'transform 0.3s ease-out' };
  };

  return (
    <div
      ref={containerRef}
      className="relative bg-gray-100 overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* PDF Document with sliding effect */}
      <div className="min-h-[400px] flex items-center justify-center">
        {pdfLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-gray-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-gray-500 text-sm">Loading PDF...</p>
            </div>
          </div>
        )}
        <div style={getTransformStyle()}>
          <Document
            file={fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading=""
            error={
              <div className="p-8 text-center">
                <p className="text-red-500">Failed to load PDF</p>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block px-4 py-2 bg-primary-600 text-white rounded-lg"
                >
                  Open PDF
                </a>
              </div>
            }
          >
            <Page
              pageNumber={currentPage}
              width={pageWidth}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              loading=""
            />
          </Document>
        </div>
      </div>

      {/* Page Indicator - always visible */}
      {numPages > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur">
          {currentPage} / {numPages}
        </div>
      )}

      {/* Swipe hint on first load */}
      {numPages > 1 && currentPage === 1 && !isDragging && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-black/40 text-white px-3 py-1.5 rounded-full text-xs backdrop-blur animate-pulse">
          ← Swipe to navigate →
        </div>
      )}

      {/* Edge indicators while dragging */}
      {isDragging && dragOffset > 30 && currentPage > 1 && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 bg-primary-600/80 text-white w-10 h-10 rounded-full flex items-center justify-center backdrop-blur">
          <FiChevronLeft className="w-6 h-6" />
        </div>
      )}
      {isDragging && dragOffset < -30 && currentPage < numPages && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-600/80 text-white w-10 h-10 rounded-full flex items-center justify-center backdrop-blur">
          <FiChevronRight className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

const MenuView = () => {
  const { slug } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentMenuIndex, setCurrentMenuIndex] = useState(0);
  const [showSocialMenu, setShowSocialMenu] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    fetchRestaurant();
    recordScan(slug).catch(() => {});
  }, [slug]);

  const fetchRestaurant = async () => {
    try {
      const res = await getPublicRestaurant(slug);
      setRestaurant(res.data);
    } catch (err) {
      setError('Restaurant not found');
    } finally {
      setLoading(false);
    }
  };

  const socialIcons = {
    whatsapp: { icon: FaWhatsapp, color: 'bg-green-500', hoverColor: 'hover:bg-green-600', label: 'WhatsApp' },
    instagram: { icon: FiInstagram, color: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500', hoverColor: '', label: 'Instagram' },
    facebook: { icon: FaFacebook, color: 'bg-blue-600', hoverColor: 'hover:bg-blue-700', label: 'Facebook' },
    tiktok: { icon: FaTiktok, color: 'bg-black', hoverColor: 'hover:bg-gray-800', label: 'TikTok' },
    youtube: { icon: FiYoutube, color: 'bg-red-600', hoverColor: 'hover:bg-red-700', label: 'YouTube' },
    website: { icon: FiGlobe, color: 'bg-gray-700', hoverColor: 'hover:bg-gray-800', label: 'Website' }
  };

  const formatSocialLink = (platform, value) => {
    if (!value) return null;
    if (platform === 'whatsapp') {
      const number = value.replace(/\D/g, '');
      return `https://wa.me/${number}`;
    }
    if (value.startsWith('http')) return value;
    if (platform === 'instagram') return `https://instagram.com/${value.replace('@', '')}`;
    if (platform === 'facebook') return `https://facebook.com/${value}`;
    if (platform === 'tiktok') return `https://tiktok.com/@${value.replace('@', '')}`;
    if (platform === 'youtube') return `https://youtube.com/${value}`;
    return value;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
        <div className="text-center px-6">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiMenuAlt3 className="w-10 h-10 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Not Found</h1>
          <p className="text-gray-600">The menu you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const activeSocialLinks = Object.entries(restaurant.socialLinks || {}).filter(([_, value]) => value);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Floating Social Button */}
      {activeSocialLinks.length > 0 && (
        <>
          {/* Overlay */}
          {showSocialMenu && (
            <div
              className="fixed inset-0 bg-black/30 z-40 transition-opacity"
              onClick={() => setShowSocialMenu(false)}
            />
          )}

          {/* Floating Action Button */}
          <div className="fixed bottom-6 right-6 z-50">
            {/* Social Icons - Fan out when open */}
            <div className={`absolute bottom-16 right-0 flex flex-col-reverse gap-3 transition-all duration-300 ${
              showSocialMenu ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
            }`}>
              {activeSocialLinks.map(([platform, value], index) => {
                const social = socialIcons[platform];
                if (!social) return null;
                const Icon = social.icon;
                const link = formatSocialLink(platform, value);

                return (
                  <a
                    key={platform}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${social.color} ${social.hoverColor} text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center transform transition-all duration-300 hover:scale-110`}
                    style={{
                      transitionDelay: showSocialMenu ? `${index * 50}ms` : '0ms',
                      transform: showSocialMenu ? 'scale(1)' : 'scale(0)'
                    }}
                    title={social.label}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>

            {/* Main FAB Button */}
            <button
              onClick={() => setShowSocialMenu(!showSocialMenu)}
              className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 ${
                showSocialMenu
                  ? 'bg-gray-800 rotate-45'
                  : 'bg-primary-600 hover:bg-primary-700'
              }`}
            >
              {showSocialMenu ? (
                <FiX className="w-6 h-6 text-white" />
              ) : (
                <FiShare2 className="w-6 h-6 text-white" />
              )}
            </button>
          </div>
        </>
      )}

      {/* Header with Gradient */}
      <header className="bg-gradient-to-r from-primary-600 to-primary-700 text-white relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative max-w-lg mx-auto px-6 py-8 text-center">
          {restaurant.logo ? (
            <div className="relative inline-block mb-4">
              <img
                src={getFileUrl(restaurant.logo)}
                alt={restaurant.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl"
              />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-3 border-white flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            </div>
          ) : (
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
              <span className="text-4xl font-bold text-white">{restaurant.name.charAt(0)}</span>
            </div>
          )}
          <h1 className="text-2xl font-bold mb-1">{restaurant.name}</h1>
          {restaurant.description && (
            <p className="text-white/80 text-sm">{restaurant.description}</p>
          )}
        </div>
      </header>

      {/* Menu Section */}
      <div className="max-w-lg mx-auto px-4 -mt-4 pb-24 relative z-10">
        {restaurant.menus && restaurant.menus.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Menu Tabs for multiple menus */}
            {restaurant.menus.length > 1 && (
              <div className="flex border-b overflow-x-auto scrollbar-hide">
                {restaurant.menus.map((menu, index) => (
                  <button
                    key={menu._id}
                    onClick={() => setCurrentMenuIndex(index)}
                    className={`flex-shrink-0 px-6 py-4 text-sm font-medium transition-all relative ${
                      index === currentMenuIndex
                        ? 'text-primary-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {menu.title}
                    {index === currentMenuIndex && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"></div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Menu Display */}
            <div className="relative">
              {restaurant.menus[currentMenuIndex].type === 'pdf' ? (
                <PDFViewer fileUrl={getFileUrl(restaurant.menus[currentMenuIndex].filePath)} />
              ) : (
                <div className="relative">
                  {!imageLoaded && (
                    <div className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center">
                      <div className="w-10 h-10 border-4 border-gray-200 border-t-primary-600 rounded-full animate-spin"></div>
                    </div>
                  )}
                  <img
                    src={getFileUrl(restaurant.menus[currentMenuIndex].filePath)}
                    alt={restaurant.menus[currentMenuIndex].title}
                    className={`w-full transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                    onLoad={() => setImageLoaded(true)}
                  />
                </div>
              )}

              {/* Navigation Arrows for multiple menus */}
              {restaurant.menus.length > 1 && (
                <>
                  <button
                    onClick={() => {
                      setImageLoaded(false);
                      setCurrentMenuIndex((prev) => (prev > 0 ? prev - 1 : restaurant.menus.length - 1));
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-all"
                  >
                    <FiChevronLeft className="w-5 h-5 text-gray-700" />
                  </button>
                  <button
                    onClick={() => {
                      setImageLoaded(false);
                      setCurrentMenuIndex((prev) => (prev < restaurant.menus.length - 1 ? prev + 1 : 0));
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-all"
                  >
                    <FiChevronRight className="w-5 h-5 text-gray-700" />
                  </button>
                </>
              )}
            </div>

            {/* Menu Indicator Dots */}
            {restaurant.menus.length > 1 && (
              <div className="flex justify-center gap-2 py-4 bg-gray-50">
                {restaurant.menus.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setImageLoaded(false);
                      setCurrentMenuIndex(index);
                    }}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentMenuIndex
                        ? 'w-6 bg-primary-600'
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <HiMenuAlt3 className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">Menu coming soon!</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 py-3 bg-white/80 backdrop-blur border-t border-gray-100 text-center text-gray-500 text-xs">
        Powered by <span className="font-semibold text-primary-600">QR Menu</span>
      </footer>
    </div>
  );
};

export default MenuView;
