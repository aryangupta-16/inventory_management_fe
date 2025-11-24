"use client"

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchCustomers, deleteCustomer, createCustomer, updateCustomer } from '@/redux/slices/customerSlice';
import { Input } from '@/components/Input';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/Button';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import toast from 'react-hot-toast';
interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  address?: string;
}

export default function CustomersPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { list: customers, loading } = useSelector((state: RootState) => state.customers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CustomerForm>();

  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  const handleCreate = () => {
    setEditingCustomer(null);
    reset();
    setIsModalOpen(true);
  };

  const handleEdit = (customer: any) => {
    setEditingCustomer(customer);
    setValue('name', customer.name);
    setValue('email', customer.email);
    setValue('phone', customer.phone);
    setValue('address', customer.address || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      try {
        await dispatch(deleteCustomer(id)).unwrap();
        toast.success('Customer deleted successfully');
      } catch (error: any) {
        toast.error(error || 'Failed to delete customer');
      }
    }
  };

  const onSubmit = async (data: CustomerForm) => {
    try {
      if (editingCustomer) {
        await dispatch(updateCustomer({ id: editingCustomer.id, data })).unwrap();
        toast.success('Customer updated successfully');
      } else {
        await dispatch(createCustomer(data)).unwrap();
        toast.success('Customer created successfully');
      }
      setIsModalOpen(false);
      reset();
    } catch (error: any) {
      toast.error(error || 'Failed to save customer');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'totalPurchases',
      label: 'Purchases',
      render: (_: number, customer: any) => (
        <span>{_ || 0}</span>
      ),
    },
    
    {
      key: 'actions',
      label: 'Actions',
      render: (_, customer) => (
        <div className="flex gap-2">
          <Link href={`/customers/${customer.id}`}>
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => handleEdit(customer)}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleDelete(customer.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between animate-fade-in"
      >
        <div>
          <h1 className="text-5xl font-bold title-modern mb-2 animate-float">
            Customers
          </h1>
          <p className="text-gray-300 text-lg">
            Manage your customer relationships
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCreate}
          className="btn-modern gradient-bg-1 text-white px-6 py-3 rounded-xl font-semibold hover-lift"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Customer
        </motion.button>
      </motion.div>

      {/* Customers Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="card-modern p-8 rounded-xl">
          {loading ? (
            <div className="text-center py-12 text-gray-400 animate-fade-in">
              <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p>Loading customers...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    {columns.map((column) => (
                      <th key={column.key} className="text-left py-4 px-4 text-gray-400 font-medium">
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer, index) => (
                    <motion.tr
                      key={customer.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                    >
                      {columns.map((column) => (
                        <td key={column.key} className="py-4 px-4 text-white">
                          {column.render ? column.render(customer[column.key as keyof typeof customer], customer) : customer[column.key as keyof typeof customer]}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`${editingCustomer ? 'Edit' : 'Add'} Customer`}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            label="Name"
            {...register('name', { required: 'Name is required' })}
            error={errors.name?.message}
          />
          <Input
            label="Email"
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
            error={errors.email?.message}
          />
          <Input
            label="Phone"
            {...register('phone', { required: 'Phone is required' })}
            error={errors.phone?.message}
          />
          <Input
            label="Address (Optional)"
            {...register('address')}
          />

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingCustomer ? 'Update' : 'Create'} Customer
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
