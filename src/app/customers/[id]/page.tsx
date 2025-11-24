'use client';

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchCustomerById, clearSelectedCustomer } from '@/redux/slices/customerSlice';
import { fetchPurchases } from '@/redux/slices/purchaseSlice';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, DollarSign } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/helpers';

export default function CustomerDetailPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { id } = useParams();
  const { selectedCustomer, loading } = useSelector((state: RootState) => state.customers);
  const { list: allPurchases } = useSelector((state: RootState) => state.purchases);

  useEffect(() => {
    if (id) {
      dispatch(fetchCustomerById(id as string));
      dispatch(fetchPurchases());
    }

    return () => {
      dispatch(clearSelectedCustomer());
    };
  }, [dispatch, id]);

  // Filter purchases for this customer
  const customerPurchases = allPurchases.filter(purchase => purchase.customerId === id);
  const totalSpent = customerPurchases.reduce((sum, purchase) => sum + purchase.totalPrice, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading customer details...</p>
        </div>
      </div>
    );
  }

  if (!selectedCustomer) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">Customer not found</p>
        <Button onClick={() => router.back()} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {selectedCustomer.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Customer Details & Purchase History
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Customer Information
            </h2>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedCustomer.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Customer
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {selectedCustomer.email}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {selectedCustomer.phone}
                  </span>
                </div>

                {selectedCustomer.address && (
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {selectedCustomer.address}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-2">
                  <ShoppingBag className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Total Purchases
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {customerPurchases.length}
                </p>

                <div className="flex items-center gap-2 mt-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Total Spent
                  </span>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalSpent)}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Purchase History */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Purchase History
            </h2>

            {customerPurchases.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No purchases yet
              </div>
            ) : (
              <div className="space-y-4">
                {customerPurchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {purchase.productName || `Product ${purchase.productId}`}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {purchase.quantity} units • {formatDate(purchase.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(purchase.totalPrice)}
                      </p>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        purchase.status === 'completed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                      }`}>
                        {purchase.status || 'completed'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
