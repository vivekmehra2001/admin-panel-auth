export const ALLOWED_FILE_TYPES = {
  images: {
    extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
    mimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    maxSize: 10 * 1024 * 1024 
  },
  videos: {
    extensions: ['.mp4', '.webm', '.ogg', '.avi', '.mov'],
    mimeTypes: ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/quicktime'],
    maxSize: 100 * 1024 * 1024 
  },
  files: {
    extensions: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip', '.rar', '.7z'],
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/zip',
      'application/x-rar-compressed',
      'application/x-7z-compressed'
    ],
    maxSize: 50 * 1024 * 1024 
  }
};

/**
 * Validate file type and size
 * @param {File} file - The file to validate
 * @param {string} fileType - Type of file (images, videos, files)
 * @returns {Object} - { isValid: boolean, error?: string }
 */
export const validateFile = (file, fileType) => {
  const config = ALLOWED_FILE_TYPES[fileType];
  
  if (!config) {
    return { isValid: false, error: 'Invalid file type category' };
  }

  // Check file size
  if (file.size > config.maxSize) {
    const maxSizeMB = config.maxSize / (1024 * 1024);
    return { 
      isValid: false, 
      error: `File size must be less than ${maxSizeMB}MB` 
    };
  }

  // Check file extension
  const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
  if (!config.extensions.includes(fileExtension)) {
    return { 
      isValid: false, 
      error: `Invalid file extension. Allowed: ${config.extensions.join(', ')}` 
    };
  }

  // Check MIME type
  if (!config.mimeTypes.includes(file.type)) {
    return { 
      isValid: false, 
      error: `Invalid file type. Allowed: ${config.mimeTypes.join(', ')}` 
    };
  }

  return { isValid: true };
};

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Generate unique filename
 * @param {string} originalName - Original filename
 * @returns {string} - Unique filename
 */
export const generateUniqueFilename = (originalName) => {
  const timestamp = Date.now();
  const random = Math.round(Math.random() * 1E9);
  const extension = originalName.split('.').pop();
  const name = originalName.split('.').slice(0, -1).join('.');
  
  return `${name}-${timestamp}-${random}.${extension}`;
};

/**
 * Get file type from MIME type
 * @param {string} mimeType - MIME type
 * @returns {string} - File type category
 */
export const getFileTypeFromMime = (mimeType) => {
  if (mimeType.startsWith('image/')) return 'images';
  if (mimeType.startsWith('video/')) return 'videos';
  return 'files';
};

/**
 * Validate multiple files
 * @param {FileList} files - List of files to validate
 * @param {string} fileType - Type of files (images, videos, files)
 * @param {number} maxFiles - Maximum number of files allowed
 * @returns {Object} - { isValid: boolean, errors: string[], validFiles: File[] }
 */
export const validateMultipleFiles = (files, fileType, maxFiles = 10) => {
  const errors = [];
  const validFiles = [];
  
  if (files.length > maxFiles) {
    errors.push(`Maximum ${maxFiles} files allowed`);
    return { isValid: false, errors, validFiles };
  }
  
  Array.from(files).forEach((file, index) => {
    const validation = validateFile(file, fileType);
    if (!validation.isValid) {
      errors.push(`File ${index + 1}: ${validation.error}`);
    } else {
      validFiles.push(file);
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors,
    validFiles
  };
};

/**
 * Create FormData with files
 * @param {Object} formData - Form data object
 * @param {FileList} imageFiles - Image files
 * @param {FileList} videoFiles - Video files
 * @param {FileList} documentFiles - Document files
 * @returns {FormData} - FormData object
 */
export const createFormDataWithFiles = (formData, imageFiles, videoFiles, documentFiles) => {
  const formDataObj = new FormData();
  
  // Add regular form data
  Object.keys(formData).forEach(key => {
    if (formData[key] !== null && formData[key] !== undefined) {
      formDataObj.append(key, formData[key]);
    }
  });
  
  // Add image files
  if (imageFiles && imageFiles.length > 0) {
    Array.from(imageFiles).forEach(file => {
      formDataObj.append('images', file);
    });
  }
  
  // Add video files
  if (videoFiles && videoFiles.length > 0) {
    Array.from(videoFiles).forEach(file => {
      formDataObj.append('videos', file);
    });
  }
  
  // Add document files
  if (documentFiles && documentFiles.length > 0) {
    Array.from(documentFiles).forEach(file => {
      formDataObj.append('files', file);
    });
  }
  
  return formDataObj;
};
