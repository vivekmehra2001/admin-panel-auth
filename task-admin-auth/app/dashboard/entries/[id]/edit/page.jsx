"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { validateMultipleFiles, formatFileSize, createFormDataWithFiles } from "@/lib/fileUtils";

const EditEntryPage = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isPublished: false,
    images: [],
    videos: [],
    files: [],
    tags: [],
    categoryId: "",
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingEntry, setIsLoadingEntry] = useState(true);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState({
    images: [],
    videos: [],
    files: []
  });
  const [fileErrors, setFileErrors] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRefs = {
    images: useRef(null),
    videos: useRef(null),
    files: useRef(null)
  };
  
  const router = useRouter();
  const params = useParams();
  const entryId = params.id;

  useEffect(() => {
    checkAuth();
    loadCategories();
    if (entryId) {
      loadEntry();
    }
  }, [entryId]);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        router.push("/auth/login");
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      router.push("/auth/login");
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  const loadEntry = async () => {
    setIsLoadingEntry(true);
    try {
      const response = await fetch(`/api/entries/${entryId}`);
      const data = await response.json();

      if (data.success) {
        const entry = data.data;
        setFormData({
          title: entry.title,
          description: entry.description || "",
          isPublished: entry.isPublished,
          images: entry.images || [],
          videos: entry.videos || [],
          files: entry.files || [],
          tags: entry.tags || [],
          categoryId: entry.categoryId || "",
        });

      
        setUploadedFiles({
          images: (entry.images || []).map((url, index) => ({
            url,
            originalName: `image-${index + 1}`,
            filename: url.split('/').pop()
          })),
          videos: (entry.videos || []).map((url, index) => ({
            url,
            originalName: `video-${index + 1}`,
            filename: url.split('/').pop()
          })),
          files: (entry.files || []).map((url, index) => ({
            url,
            originalName: `file-${index + 1}`,
            filename: url.split('/').pop()
          }))
        });
      } else {
        setMessage(data.error || "Failed to load entry");
      }
    } catch (error) {
      console.error("Failed to load entry:", error);
      setMessage("Failed to load entry");
    } finally {
      setIsLoadingEntry(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleArrayChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item),
    }));
  };

  // File upload handlers
  const handleFileChange = async (fileType, files) => {
    if (!files || files.length === 0) return;

    const validation = validateMultipleFiles(files, fileType, 10);
    
    if (!validation.isValid) {
      setFileErrors(prev => ({
        ...prev,
        [fileType]: validation.errors
      }));
      return;
    }

    // Clear previous errors
    setFileErrors(prev => ({
      ...prev,
      [fileType]: []
    }));

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      Array.from(validation.validFiles).forEach(file => {
        formData.append(fileType, file);
      });

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        setUploadedFiles(prev => ({
          ...prev,
          [fileType]: [...prev[fileType], ...result.data[fileType]]
        }));

        // Update form data with file URLs
        const fileUrls = result.data[fileType].map(file => file.url);
        setFormData(prev => ({
          ...prev,
          [fileType]: [...prev[fileType], ...fileUrls]
        }));
      } else {
        setFileErrors(prev => ({
          ...prev,
          [fileType]: [result.error]
        }));
      }
    } catch (error) {
      console.error('File upload error:', error);
      setFileErrors(prev => ({
        ...prev,
        [fileType]: ['Upload failed. Please try again.']
      }));
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = (fileType, index) => {
    setUploadedFiles(prev => ({
      ...prev,
      [fileType]: prev[fileType].filter((_, i) => i !== index)
    }));

    setFormData(prev => ({
      ...prev,
      [fileType]: prev[fileType].filter((_, i) => i !== index)
    }));
  };

  const triggerFileInput = (fileType) => {
    fileInputRefs[fileType].current?.click();
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }
    if (formData.title.length > 200) {
      newErrors.title = "Title must be less than 200 characters";
    }
    if (formData.description && formData.description.length > 1000) {
      newErrors.description = "Description must be less than 1000 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch(`/api/entries/${entryId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Entry updated successfully!");
        setTimeout(() => {
          router.push("/dashboard/entries");
        }, 2000);
      } else {
        setMessage(data.error || "Failed to update entry");
      }
    } catch (error) {
      console.error("Update entry error:", error);
      setMessage("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (isLoadingEntry) {
    return (
      <DashboardLayout user={user}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900">Edit Entry</h2>

          <div className="mt-6">
            <div className="bg-white shadow rounded-lg">
              <form onSubmit={handleSubmit} className="space-y-6 p-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={`mt-1 text-gray-500 block w-full border ${
                      errors.title ? "border-red-300" : "border-gray-300"
                    } rounded-md py-2 px-3 focus:outline-none`}
                    placeholder="Enter entry title"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={`mt-1 text-gray-500 block w-full border ${
                      errors.description ? "border-red-300" : "border-gray-300"
                    } rounded-md py-2 px-3`}
                    placeholder="Enter description"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md py-2 px-3"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={formData.tags.join(", ")}
                    onChange={(e) => handleArrayChange("tags", e.target.value)}
                    className="mt-1 text-gray-500 block w-full border border-gray-300 rounded-md py-2 px-3"
                    placeholder="tag1, tag2"
                  />
                </div>

                {/* File Upload Sections */}
                <div className="space-y-6">
                  {/* Images Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Images (JPG, PNG, GIF, WebP, SVG)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                      <input
                        ref={fileInputRefs.images}
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => handleFileChange('images', e.target.files)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => triggerFileInput('images')}
                        disabled={isUploading}
                        className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {isUploading ? 'Uploading...' : 'Add Images'}
                      </button>
                      {fileErrors.images && fileErrors.images.length > 0 && (
                        <div className="mt-2 text-sm text-red-600">
                          {fileErrors.images.map((error, index) => (
                            <div key={index}>{error}</div>
                          ))}
                        </div>
                      )}
                      {uploadedFiles.images.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {uploadedFiles.images.map((file, index) => (
                            <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                              <span className="text-sm text-gray-700">{file.originalName}</span>
                              <button
                                type="button"
                                onClick={() => removeFile('images', index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Videos Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Videos (MP4, WebM, OGG, AVI, MOV)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                      <input
                        ref={fileInputRefs.videos}
                        type="file"
                        multiple
                        accept="video/*"
                        onChange={(e) => handleFileChange('videos', e.target.files)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => triggerFileInput('videos')}
                        disabled={isUploading}
                        className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {isUploading ? 'Uploading...' : 'Add Videos'}
                      </button>
                      {fileErrors.videos && fileErrors.videos.length > 0 && (
                        <div className="mt-2 text-sm text-red-600">
                          {fileErrors.videos.map((error, index) => (
                            <div key={index}>{error}</div>
                          ))}
                        </div>
                      )}
                      {uploadedFiles.videos.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {uploadedFiles.videos.map((file, index) => (
                            <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                              <span className="text-sm text-gray-700">{file.originalName}</span>
                              <button
                                type="button"
                                onClick={() => removeFile('videos', index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Files Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Documents (PDF, DOC, DOCX, XLS, XLSX, ZIP, RAR, 7Z)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                      <input
                        ref={fileInputRefs.files}
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.7z"
                        onChange={(e) => handleFileChange('files', e.target.files)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => triggerFileInput('files')}
                        disabled={isUploading}
                        className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {isUploading ? 'Uploading...' : 'Add Documents'}
                      </button>
                      {fileErrors.files && fileErrors.files.length > 0 && (
                        <div className="mt-2 text-sm text-red-600">
                          {fileErrors.files.map((error, index) => (
                            <div key={index}>{error}</div>
                          ))}
                        </div>
                      )}
                      {uploadedFiles.files.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {uploadedFiles.files.map((file, index) => (
                            <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                              <span className="text-sm text-gray-700">{file.originalName}</span>
                              <button
                                type="button"
                                onClick={() => removeFile('files', index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Publish */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isPublished"
                    checked={formData.isPublished}
                    onChange={handleChange}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-900">
                    Publish this entry
                  </label>
                </div>

                {/* Message */}
                {message && (
                  <div
                    className={`p-3 rounded-md text-sm ${
                      message.includes("success")
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {message}
                  </div>
                )}

                {/* Buttons */}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard/entries")}
                    className="bg-gray-200 px-4 py-2 rounded-md text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
                  >
                    {isLoading ? "Updating..." : "Update Entry"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EditEntryPage;
