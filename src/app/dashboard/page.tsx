'use client';

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchCustomers, Customer } from '@/redux/slices/customerSlice';
import { fetchProducts, Product } from '@/redux/slices/productSlice';
import { fetchPurchases, Purchase } from '@/redux/slices/purchaseSlice';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/utils/helpers';

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { list: customers } = useSelector((state: RootState) => state.customers as { list: Customer[], selectedCustomer: Customer | null, loading: boolean, error: string | null });
  const { list: products } = useSelector((state: RootState) => state.products as { list: Product[], selectedProduct: Product | null, loading: boolean, error: string | null });
  const { list: purchases } = useSelector((state: RootState) => state.purchases as { list: Purchase[], loading: boolean, error: string | null });

  useEffect(() => {
    dispatch(fetchCustomers());
    dispatch(fetchProducts());
    dispatch(fetchPurchases());
  }, [dispatch]);

  // Calculate KPIs
  const totalCustomers = customers?.length;
  const totalProducts = products?.length;
  const totalPurchases = purchases?.length;
  const totalRevenue = purchases?.reduce((sum: number, purchase: any) => sum + purchase.totalPrice, 0);

  const kpiCards = [
    {
      title: 'Total Customers',
      value: totalCustomers,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      trend: '+12%',
    },
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'from-green-500 to-green-600',
      trend: '+5%',
    },
    {
      title: 'Total Purchases',
      value: totalPurchases,
      icon: ShoppingCart,
      color: 'from-purple-500 to-purple-600',
      trend: '+8%',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      icon: DollarSign,
      color: 'from-yellow-500 to-orange-600',
      trend: '+15%',
    },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center animate-fade-in"
      >
        <h1 className="text-5xl font-bold title-modern mb-4 animate-float">
          Dashboard
        </h1>
        <p className="text-gray-300 text-lg">
          Welcome to your modern inventory management system
        </p>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="animate-bounce-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="card-modern hover-lift p-6 rounded-xl">
                <div className={`absolute inset-0 bg-gradient-to-br ${kpi.color} opacity-10 rounded-xl`} />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${kpi.color} animate-glow`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-green-400 text-sm font-semibold">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        {kpi.trend}
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-1">
                      {kpi.title}
                    </h3>
                    <p className="text-3xl font-bold text-white">
                      {kpi.value}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="card-modern p-8 rounded-xl">
          <h2 className="text-2xl font-semibold text-white mb-6 animate-slide-in">
            Recent Purchases
          </h2>
          {purchases.length === 0 ? (
            <div className="text-center py-12 text-gray-400 animate-fade-in">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-lg">No purchases yet</p>
              <p className="text-sm mt-2">Start adding products to see your inventory in action!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {purchases.slice(0, 5).map((purchase: any, index) => (
                <motion.div
                  key={purchase.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 glass rounded-lg hover-lift"
                >
                  <div>
                    <p className="font-medium text-white">
                      {purchase.productName || `Product ${purchase.productId}`}
                    </p>
                    <p className="text-sm text-gray-400">
                      {purchase.customerName || `Customer ${purchase.customerId}`} • {purchase.quantity} units
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">
                      {formatCurrency(purchase.totalPrice)}
                    </p>
                    <p className="text-sm text-gray-400">
                      {new Date(purchase.date).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
