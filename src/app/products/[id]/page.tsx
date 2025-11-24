'use client';

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchProductById, clearSelectedProduct } from '@/redux/slices/productSlice';
import { updateStock } from '@/redux/slices/stockSlice';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/Input';
import { ArrowLeft, Package, DollarSign, TrendingUp, TrendingDown, Plus, Minus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface StockUpdateForm {
  quantity: number;
  type: 'add' | 'remove';
}

export default function ProductDetailPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { id } = useParams();
  const { selectedProduct, loading } = useSelector((state: RootState) => state.products);
  const { loading: stockLoading } = useSelector((state: RootState) => state.stock);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<StockUpdateForm>();

  const updateType = watch('type');

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id as string));
    }

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  const handleStockUpdate = async (data: StockUpdateForm) => {
    try {
      await dispatch(updateStock({
        productId: id as string,
        quantity: data.quantity,
        type: data.type,
      })).unwrap();
      toast.success(`Stock ${data.type === 'add' ? 'increased' : 'decreased'} successfully`);
      setIsStockModalOpen(false);
      reset();
      // Refresh product data
      dispatch(fetchProductById(id as string));
    } catch (error: any) {
      toast.error(error || 'Failed to update stock');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!selectedProduct) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">Product not found</p>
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
            {selectedProduct.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Product Details & Stock Management
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Product Information
            </h2>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <Package className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedProduct.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    SKU: {selectedProduct.sku || 'N/A'}
                  </p>
                </div>
              </div>

              {selectedProduct.description && (
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white mb-2">Description</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedProduct.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Price</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      ${selectedProduct.price.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Category</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {selectedProduct.category || 'Uncategorized'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Stock Management */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Stock Management
              </h2>
              <Button onClick={() => setIsStockModalOpen(true)}>
                Update Stock
              </Button>
            </div>

            <div className="space-y-6">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
                  selectedProduct.stock > 10
                    ? 'bg-green-100 dark:bg-green-900'
                    : selectedProduct.stock > 0
                    ? 'bg-yellow-100 dark:bg-yellow-900'
                    : 'bg-red-100 dark:bg-red-900'
                }`}>
                  <span className={`text-3xl font-bold ${
                    selectedProduct.stock > 10
                      ? 'text-green-600 dark:text-green-400'
                      : selectedProduct.stock > 0
                      ? 'text-yellow-600 dark:text-yellow-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {selectedProduct.stock}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Current Stock</p>
                <div className="flex items-center justify-center gap-2">
                  {selectedProduct.stock > 10 ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : selectedProduct.stock > 0 ? (
                    <TrendingDown className="w-5 h-5 text-yellow-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                  <span className={`text-sm font-medium ${
                    selectedProduct.stock > 10
                      ? 'text-green-600'
                      : selectedProduct.stock > 0
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}>
                    {selectedProduct.stock > 10 ? 'In Stock' : selectedProduct.stock > 0 ? 'Low Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Stock Value</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    ${(selectedProduct.price * selectedProduct.stock).toFixed(2)}
                  </p>
                </div>
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Low Stock Alert</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    ≤ 10 units
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Stock Update Modal */}
      <Modal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        title="Update Stock"
      >
        <form onSubmit={handleSubmit(handleStockUpdate)} className="space-y-6">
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
            label={`Quantity to ${updateType === 'add' ? 'Add' : 'Remove'}`}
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
              onClick={() => setIsStockModalOpen(false)}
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
