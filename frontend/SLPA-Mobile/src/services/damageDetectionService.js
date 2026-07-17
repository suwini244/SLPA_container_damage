import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/config';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds for image processing
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

/**
 * Upload image for damage detection
 * @param {string} imageUri - Local file URI of the image
 * @param {string} containerId - Container identification number
 * @param {boolean} debugMode - Enable debug mode for additional images
 * @returns {Promise} Detection results with damages array
 */
export const detectDamage = async (imageUri, containerId = '', debugMode = false) => {
  try {
    const formData = new FormData();
    
    // Append image file
    const filename = imageUri.split('/').pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    
    formData.append('file', {
      uri: imageUri,
      name: filename,
      type: type,
    });
    
    // Append container ID if provided
    if (containerId) {
      formData.append('container_id', containerId);
    }
    
    // Append debug flag if enabled
    if (debugMode) {
      formData.append('debug', 'true');
    }

    const response = await apiClient.post(API_ENDPOINTS.DETECT, formData);
    return response.data;
  } catch (error) {
    console.error('Error detecting damage:', error);
    throw handleApiError(error);
  }
};

/**
 * Batch upload multiple images for damage detection
 * @param {Array} imageUris - Array of local file URIs
 * @param {string} containerId - Container identification number
 * @returns {Promise<Array>} Array of detection results
 */
export const detectMultipleDamages = async (imageUris, containerId = '') => {
  try {
    const promises = imageUris.map(uri => detectDamage(uri, containerId));
    const results = await Promise.all(promises);
    return results;
  } catch (error) {
    console.error('Error in batch detection:', error);
    throw error;
  }
};

/**
 * Handle API errors and return user-friendly messages
 */
const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error
    const status = error.response.status;
    const message = error.response.data?.message || error.response.data?.error;
    
    switch (status) {
      case 400:
        return new Error(message || 'Invalid image or request');
      case 404:
        return new Error('Detection service not found');
      case 413:
        return new Error('Image file too large');
      case 500:
        return new Error('Server error during detection');
      default:
        return new Error(message || 'Detection failed');
    }
  } else if (error.request) {
    // Network error
    return new Error('Network error. Please check your connection');
  } else {
    return new Error('An unexpected error occurred');
  }
};

export default {
  detectDamage,
  detectMultipleDamages,
};
