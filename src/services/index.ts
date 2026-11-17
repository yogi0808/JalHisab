export * from './customers';
export * from './deliveries';
export * from './dashboard';

import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from './customers';
import {
  getDeliveries,
  getDeliveryCount,
  getDeliveryMetrics,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  deleteDelivery,
} from './deliveries';
import {
  getDashboardStats,
  getTodayStock,
  setTodayStock,
  getTodayCustomerDeliveries,
  quickLogJarChange,
} from './dashboard';

/**
 * ==========================================
 * UNIFIED BACKEND SERVICE OBJECT
 * ==========================================
 */

export const service = {
  // Customers
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,

  // Deliveries / History
  getDeliveries,
  getDeliveryCount,
  getDeliveryMetrics,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  deleteDelivery,

  // Dashboard
  getDashboardStats,
  getTodayStock,
  setTodayStock,
  getTodayCustomerDeliveries,
  quickLogJarChange,
};

export default service;
