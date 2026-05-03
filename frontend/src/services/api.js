import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear invalid/expired token — don't reload to avoid infinite loops
      const hadToken = !!localStorage.getItem('token');
      localStorage.removeItem('token');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      // Only redirect to login if user WAS logged in (token just expired)
      if (hadToken && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (data) => api.post('/auth/register/', data),
  getProfile: () => api.get('/auth/profile/'),
};

export const productAPI = {
  getProducts: (params) => api.get('/products/', { params }),
  getFeaturedProducts: () => api.get('/products/featured/'),
  getProductDetails: (slug) => api.get(`/products/${slug}/`),
  getCategories: () => api.get('/categories/'),
  getSubcategories: (category) => api.get('/products/subcategories/', { params: { category } }),
  validatePromoCode: (code) => api.post('/products/promo/validate/', { code }),
};

export const cartAPI = {
  getCart: () => api.get('/cart/'),
  addToCart: (data) => api.post('/cart/add/', data),
  updateCartItem: (id, data) => api.patch(`/cart/items/${id}/`, data),
  removeCartItem: (id) => api.delete(`/cart/items/${id}/`),
};

export const orderAPI = {
  getOrders: () => api.get('/orders/'),
  createOrder: (data) => api.post('/orders/create/', data),
};

export const reviewAPI = {
  getReviews: (slug) => api.get(`/products/${slug}/reviews/`),
  createReview: (slug, data) => api.post(`/products/${slug}/reviews/`, data),
};

export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist/'),
  toggleWishlist: (productId) => api.post('/wishlist/', { product: productId }),
};

export default api;
