import axiosInstance from './axiosInstance';

const paymentsApi = {
  createOrder: (amountRupees) =>
    axiosInstance.post('/api/payments/create-order', { amountRupees }),

  verifyPayment: (payload) =>
    axiosInstance.post('/api/payments/verify', payload),
};

export default paymentsApi;
