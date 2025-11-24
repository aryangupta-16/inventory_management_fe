'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { RootState, AppDispatch } from '@/redux/store';
import { loadUserFromStorage } from '@/redux/slices/authSlice';
import { DashboardLayout } from '@/components/DashboardLayout';

interface AuthWrapperProps {
  children: React.ReactNode;
}

export const AuthWrapper: React.FC<AuthWrapperProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, loading, initialized } = useSelector((state: RootState) => state.auth);

  // Load user from localStorage on component mount
  useEffect(() => {
    if (!initialized) {
      dispatch(loadUserFromStorage());
    }
  }, [dispatch, initialized]);

  useEffect(() => {
    // Only run redirect logic after we've tried to load from storage
    if (initialized && !loading) {
      const publicRoutes = ['/login', '/signup'];
      const isPublicRoute = publicRoutes.includes(pathname);

      if (isAuthenticated && isPublicRoute) {   
        router.push('/dashboard');
      } else if (!isAuthenticated && !isPublicRoute) {
        router.push('/login');
      }
    }
  }, [isAuthenticated, loading, pathname, router, initialized]);

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen gradient-bg-5 flex items-center justify-center">
        <div className="text-center text-white animate-fade-in">
          <div className="animate-spin w-12 h-12 border-4 border-white/30 border-t-white rounded-full mx-auto mb-6 animate-glow"></div>
          <h2 className="text-2xl font-bold mb-2 gradient-text">Loading Inventory Management</h2>
          <p className="text-white/80 animate-pulse">Initializing your modern dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {isAuthenticated ? (
        <DashboardLayout>{children}</DashboardLayout>
      ) : (
        children
      )}
    </>
  );
};
