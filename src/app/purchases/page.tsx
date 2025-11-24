'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchPurchases, createPurchase } from '@/redux/slices/purchaseSlice';
import { fetchCustomers } from '@/redux/slices/customerSlice';
import { fetchProducts } from '@/redux/slices/productSlice';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Table } from '@/components/Table';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/Input';
import { Plus, ShoppingCart } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface PurchaseForm {
  customerId: string;
  productId: string;
  quantity: number;
}

export default function PurchasesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { list: purchases, loading } = useSelector((state: RootState) => state.purchases);
  const { list: customers } = useSelector((state: RootState) => state.customers);
  const { list: products } = useSelector((state: RootState) => state.products);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<PurchaseForm>();

  const selectedProductId = watch('productId');
  const selectedProduct = products.find(p => p.id === selectedProductId);

  useEffect(() => {
    dispatch(fetchPurchases());
    dispatch(fetchCustomers());
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleCreatePurchase = () => {
    reset();
    setIsModalOpen(true);
  };

  const onSubmit = async (data: PurchaseForm) => {
    try {
      const product = products.find(p => p.id === data.productId);
      if (!product) {
        toast.error('Product not found');
        return;
      }

      if (product.stock < data.quantity) {
        toast.error('Insufficient stock');
        return;
      }

      const totalPrice = product.price * data.quantity;

      await dispatch(createPurchase({
        ...data,
        totalPrice,
      })).unwrap();

      toast.success('Purchase created successfully');
      setIsModalOpen(false);
      reset();
    } catch (error: any) {
      toast.error(error || 'Failed to create purchase');
    }
  };

  const columns = [
    { key: 'customerName', label: 'Customer' },
    { key: 'productName', label: 'Product' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (quantity: number) => `${quantity} units`,
    },
    {
      key: 'totalPrice',
      label: 'Total',
      render: (price: number) => `$${price.toFixed(2)}`,
    },
    {
      key: 'date',
      label: 'Date',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      key: 'status',
      label: 'Status',
      render: (status: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 'completed'
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
        }`}>
          {status || 'completed'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Purchases
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage all purchases
          </p>
        </div>
        <Button onClick={handleCreatePurchase}>
          <Plus className="w-5 h-5 mr-2" />
          New Purchase
        </Button>
      </motion.div>

      {/* Purchases Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="p-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              Loading purchases...
            </div>
          ) : purchases.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No purchases yet
            </div>
          ) : (
            <Table columns={columns} data={purchases} />
          )}
        </Card>
      </motion.div>

      {/* New Purchase Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="New Purchase"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Customer
            </label>
            <select
              {...register('customerId', { required: 'Please select a customer' })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select a customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.email}
                </option>
              ))}
            </select>
            {errors.customerId && (
              <p className="mt-1 text-sm text-red-500">{errors.customerId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Product
            </label>
            <select
              {...register('productId', { required: 'Please select a product' })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select a product</option>
              {products
                .filter((product) => product.stock > 0)
                .map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - ${product.price.toFixed(2)} (Stock: {product.stock})
                  </option>
                ))}
            </select>
            {errors.productId && (
              <p className="mt-1 text-sm text-red-500">{errors.productId.message}</p>
            )}
          </div>

          {selectedProduct && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedProduct.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    ${selectedProduct.price.toFixed(2)} each
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Available Stock</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {selectedProduct.stock} units
                  </p>
                </div>
              </div>
            </div>
          )}

          <Input
            label="Quantity"
            type="number"
            {...register('quantity', {
              required: 'Quantity is required',
              min: { value: 1, message: 'Quantity must be at least 1' },
              max: {
                value: selectedProduct?.stock || 999,
                message: `Cannot exceed available stock (${selectedProduct?.stock || 0})`
              }
            })}
            error={errors.quantity?.message}
          />

          {selectedProduct && watch('quantity') && (
            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Total Price:
                </span>
                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  ${(selectedProduct.price * (watch('quantity') || 0)).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              <ShoppingCart className="w-5 h-5 mr-2" />
              Create Purchase
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
