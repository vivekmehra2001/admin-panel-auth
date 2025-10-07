import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure upload directory exists
const uploadDir = "./public/uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// File type validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    images: /^image\/(jpeg|jpg|png|gif|webp|svg)$/,
    videos: /^video\/(mp4|webm|ogg|avi|mov)$/,
    files: /^application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|zip|rar|7z)$/
  };

  const fileType = file.fieldname; // 'images', 'videos', or 'files'
  const isValidType = allowedTypes[fileType]?.test(file.mimetype);

  if (isValidType) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${fileType}. Allowed: ${Object.keys(allowedTypes).join(', ')}`), false);
  }
};

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fileType = file.fieldname;
    const typeDir = path.join(uploadDir, fileType);
    
    if (!fs.existsSync(typeDir)) {
      fs.mkdirSync(typeDir, { recursive: true });
    }
    
    cb(null, typeDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// Multer configuration
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
    files: 10 // Maximum 10 files per request
  }
});

// Middleware for single file upload
export const uploadSingle = (fieldName) => upload.single(fieldName);

// Middleware for multiple files upload
export const uploadMultiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

// Middleware for multiple fields upload
export const uploadFields = (fields) => upload.fields(fields);
