import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';
// Leave room for multipart headers below Vercel's request-body limit.
const MAX_IMAGE_UPLOAD_BYTES = 4_000_000;
const IMAGE_UPLOAD_SIZE_MESSAGE = 'Images must be 4 MB or less in total per upload. Resize the images or upload fewer at a time.';

if (!import.meta.env.VITE_API_URL) {
  console.warn("Frontend is falling back to localhost; check Vercel environment variables.");
}


const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    Authorization: `Bearer ${token}`
  };
};

const inventoryService = {
  getInventory: async (params = {}) => {
    const response = await axios.get(`${API_URL}/inventory`, {
      headers: getAuthHeaders(),
      params
    });

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to load inventory');
    }

    return {
      items: response.data.data || [],
      pagination: response.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 }
    };
  },

  addMedicineToInventory: async (payload) => {
    const response = await axios.post(`${API_URL}/inventory/medicines`, payload, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      }
    });

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to add medicine');
    }

    return response.data.data;
  },

  uploadMedicineImage: async (inventoryId, files) => {
    const imageFiles = (Array.isArray(files) ? files : [files]).slice(0, 4).filter(Boolean);
    const totalBytes = imageFiles.reduce((sum, file) => sum + file.size, 0);
    if (totalBytes > MAX_IMAGE_UPLOAD_BYTES) {
      throw new Error(IMAGE_UPLOAD_SIZE_MESSAGE);
    }

    const formData = new FormData();
    imageFiles.forEach((file) => formData.append('images', file));

    let response;
    try {
      response = await axios.post(`${API_URL}/inventory/${inventoryId}/image`, formData, {
        headers: getAuthHeaders(),
        timeout: 35_000,
        validateStatus: (status) => (status >= 200 && status < 300) || status === 413
      });
    } catch (error) {
      if (error.code === 'ECONNABORTED' || /timeout of 35000ms exceeded/i.test(error.message)) {
        throw new Error('The upload server did not respond. Refresh the product to check whether the image was saved before retrying.');
      }
      throw error;
    }

    if (response.status === 413) {
      throw new Error(IMAGE_UPLOAD_SIZE_MESSAGE);
    }

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to upload medicine image');
    }

    return response.data.data;
  },

  deleteMedicineImage: async (inventoryId, imageUrl) => {
    const response = await axios.delete(`${API_URL}/inventory/${inventoryId}/image`, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      data: { imageUrl }
    });

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete medicine image');
    }

    return response.data.data;
  },

  updateInventoryItem: async (inventoryId, payload) => {
    const response = await axios.patch(`${API_URL}/inventory/${inventoryId}`, payload, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      }
    });

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to update inventory item');
    }

    return response.data.data;
  },

  deleteInventoryItem: async (inventoryId) => {
    const response = await axios.delete(`${API_URL}/inventory/${inventoryId}`, {
      headers: getAuthHeaders()
    });

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete inventory item');
    }

    return true;
  }
};

export default inventoryService;
