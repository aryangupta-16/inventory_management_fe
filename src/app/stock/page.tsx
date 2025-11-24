'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchProducts } from '@/redux/slices/productSlice';
import { updateStock } from '@/redux/slices/stockSlice';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Table } from '@/components/Table';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/Input';
import { Package, Plus, Minus, AlertTriangle, TrendingUp } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface StockUpdateForm {
  productId: string;
  quantity: number;
  type: 'add' | 'remove';
}

export default function StockPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { list: products, loading } = useSelector((state: RootState) => state.products);
  const { loading: stockLoading } = useSelector((state: RootState) => state.stock);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StockUpdateForm>();

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleStockUpdate = (product: any) => {
    setValue('productId', product.id);
    setValue('quantity', 1);
    setValue('type', 'add');
    setIsModalOpen(true);
  };

  const onSubmit = async (data: StockUpdateForm) => {
    try {
      await dispatch(updateStock(data)).unwrap();
      toast.success(`Stock ${data.type === 'add' ? 'increased' : 'decreased'} successfully`);
      setIsModalOpen(false);
      reset();
      // Refresh products
      dispatch(fetchProducts());
    } catch (error: any) {
      toast.error(error || 'Failed to update stock');
    }
  };

  const columns = [
    { key: 'name', label: 'Product Name' },
    { key: 'sku', label: 'SKU' },
    {
      key: 'stock',
      label: 'Current Stock',
      render: (stock: number) => (
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            stock > 10
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
              : stock > 0
              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
          }`}>
            {stock} units
          </span>
          {stock <= 5 && stock > 0 && (
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
          )}
          {stock === 0 && (
            <AlertTriangle className="w-4 h-4 text-red-600" />
          )}
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Unit Price',
      render: (price: number) => `$${price.toFixed(2)}`,
    },
    {
      key: 'stockValue',
      label: 'Stock Value',
      render: (_, product) => `$${(product.price * product.stock).toFixed(2)}`,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, product) => (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => handleStockUpdate(product)}
        >
          Update Stock
        </Button>
      ),
    },
  ];

  // Calculate total stock value
  const totalStockValue = products.reduce((sum, product) => sum + (product.price * product.stock), 0);

  // Get low stock products
  const lowStockProducts = products.filter(product => product.stock <= 5 && product.stock > 0);
  const outOfStockProducts = products.filter(product => product.stock === 0);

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
            Stock Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your inventory and stock levels
          </p>
        </div>
      </motion.div>

      {/* Stock Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card hover gradient className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Products
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {products.length}
                </p>
              </div>
              <Package className="w-8 h-8 text-indigo-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card hover gradient className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Stock Value
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  ${totalStockValue.toFixed(2)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card hover gradient className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Low Stock Items
                </p>
                <p className="text-3xl font-bold text-yellow-600">
                  {lowStockProducts.length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card hover gradient className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Out of Stock
                </p>
                <p className="text-3xl font-bold text-red-600">
                  {outOfStockProducts.length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6 border-yellow-200 dark:border-yellow-800">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Low Stock Alerts
              </h2>
            </div>
            <div className="space-y-2">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {product.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      SKU: {product.sku} • Only {product.stock} units remaining
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStockUpdate(product)}
                  >
                    Update Stock
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Products Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              All Products
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              Loading products...
            </div>
          ) : (
            <Table columns={columns} data={products} />
          )}
        </Card>
      </motion.div>

      {/* Stock Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Update Stock"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Update Type
            </label>
            <div className="flex gap-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="add"
                  {...register('type', { required: 'Please select update type' })}
                  className="mr-2"
                />
                <Plus className="w-4 h-4 mr-1 text-green-600" />
                <span>Add Stock</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="remove"
                  {...register('type', { required: 'Please select update type' })}
                  className="mr-2"
                />
                <Minus className="w-4 h-4 mr-1 text-red-600" />
                <span>Remove Stock</span>
              </label>
            </div>
            {errors.type && (
              <p className="mt-1 text-sm text-red-500">{errors.type.message}</p>
            )}
          </div>

          <Input
            label={`Quantity to ${watch('type') === 'add' ? 'Add' : 'Remove'}`}
            type="number"
            {...register('quantity', {
              required: 'Quantity is required',
              min: { value: 1, message: 'Quantity must be at least 1' }
            })}
            error={errors.quantity?.message}
          />

          <div className="flex gap-3 pt-4">
            <Button type="submit" isLoading={stockLoading} className="flex-1">
              Update Stock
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
