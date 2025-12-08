import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Menu, X, Settings, Users, BookOpen, MessageSquare, Video, FileText  , VoicemailIcon, Shield, Target, PenSquare, Building2 } from 'lucide-react';
//eslint-disable-next-line
import { motion } from 'framer-motion';
import { useAuth } from '../../context/Auth';

function SideBar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const {auth} = useAuth();

  // Define base navigation items
  const baseNavigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    // { name: 'Login', href: '/login', icon: Users },
    { name: 'Match Job', href: '/matchJob', icon: MessageSquare },
    { name: 'Career Roadmap', href: '/career-roadmap', icon: Target },
    { name: 'Generate Assesment', href: '/genAssesment', icon: Video },
    //{ name: 'Brain Gym', href: '/voiceChat', icon: FileText },
    { name: 'Mentor Assistant', href: '/voiceChat2', icon: VoicemailIcon },
    { name: 'CV Generate', href: '/cvgenerate', icon: FileText },
    // { name: 'Custom CV', href: '/cvcustom', icon: PenSquare },
  ];

  const roleName = auth?.user?.role?.name?.toLowerCase();
  const isAdmin = Boolean(roleName && roleName.includes('admin'));

  const navigation = (() => {
    if (!isAdmin) return [...baseNavigation];

    const adminHiddenItems = new Set([
      'Match Job',
      'Career Roadmap',
      'Generate Assesment',
      'Mentor Assistant',
      'CV Generate',
    ]);

    const filteredNavigation = baseNavigation.filter(
      (item) => !adminHiddenItems.has(item.name)
    );

    filteredNavigation.splice(1, 0, { name: 'Post Job', href: '/postjob', icon: BookOpen });
    filteredNavigation.push({ name: 'Admin Dashboard', href: '/admin', icon: Shield });

    return filteredNavigation;
  })();

  // Close sidebar when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Mobile menu button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg transition-all duration-200"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </motion.button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-20 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full z-50 transition-all duration-300 ease-in-out
          ${isOpen ? 'w-64' : 'w-0 lg:w-64'} overflow-hidden
          bg-gradient-to-b from-gray-50 via-blue-50 to-purple-50
          backdrop-blur-lg shadow-xl border-r border-gray-200`}
      >
        <div className="flex flex-col h-full">
          {/* Logo area */}
          <div className="flex items-center justify-center h-20 bg-white border-b border-gray-100 shadow-sm px-4 group">
            <motion.div 
              className="flex items-center gap-2 text-2xl font-semibold text-black transition-colors duration-200 group-hover:text-blue-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Building2 className="bg-w-8 h-8 text-gray-400 group-hover:text-blue-500 transition-colors duration-200" />
              <span className="cursor-pointer">Skill Bridge</span>
            </motion.div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item, index) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={item.href}
                    className={`flex items-center px-4 py-3 text-sm rounded-xl transition-all duration-200 group
                      ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:bg-blue-50 hover:text-blue-700 hover:translate-x-1'
                      }`}
                  >
                    <Icon className={`w-5 h-5 mr-3 transition-colors duration-200 ${
                      isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-blue-600'
                    }`} />
                    {item.name}
                  </Link>
                </motion.div>
              );
            })}
          </nav>

        </div>
      </div>
    </>
  );
}

export default SideBar;
