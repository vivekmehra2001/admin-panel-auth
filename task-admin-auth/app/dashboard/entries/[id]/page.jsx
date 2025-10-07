"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Link from "next/link";

const ViewEntryPage = () => {
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const router = useRouter();
  const params = useParams();
  const entryId = params.id;

  useEffect(() => {
    checkAuth();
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

  const loadEntry = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/entries/${entryId}`);
      const data = await response.json();

      if (data.success) {
        setEntry(data.data);
      } else {
        setError(data.error || "Failed to load entry");
      }
    } catch (error) {
      console.error("Failed to load entry:", error);
      setError("Failed to load entry");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) {
      return '🖼️';
    } else if (['mp4', 'webm', 'ogg', 'avi', 'mov'].includes(ext)) {
      return '🎥';
    } else if (['pdf'].includes(ext)) {
      return '📄';
    } else if (['doc', 'docx'].includes(ext)) {
      return '📝';
    } else if (['xls', 'xlsx'].includes(ext)) {
      return '📊';
    } else if (['zip', 'rar', '7z'].includes(ext)) {
      return '📦';
    }
    return '📎';
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <DashboardLayout user={user}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout user={user}>
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
              <p className="text-red-600 mb-4">{error}</p>
              <Link
                href="/dashboard/entries"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Back to Entries
              </Link>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!entry) {
    return (
      <DashboardLayout user={user}>
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Entry Not Found</h2>
              <p className="text-gray-600 mb-4">The entry you're looking for doesn't exist.</p>
              <Link
                href="/dashboard/entries"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Back to Entries
              </Link>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="md:flex md:items-center md:justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{entry.title}</h2>
              <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                <span>Created by {entry.creator?.name || entry.creator?.email}</span>
                <span>•</span>
                <span>{formatDate(entry.createdAt)}</span>
                <span>•</span>
                <span
                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    entry.isPublished
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {entry.isPublished ? "Published" : "Draft"}
                </span>
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <Link
                href={`/dashboard/entries/${entry.id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Edit Entry
              </Link>
              <Link
                href="/dashboard/entries"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Back to Entries
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Description</h3>
                {entry.description ? (
                  <div className="prose max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">{entry.description}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No description provided</p>
                )}

                {/* Tags */}
                {entry.tags && entry.tags.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {entry.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Category */}
                {entry.category && (
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Category</h4>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                      {entry.category.name}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Files */}
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Files</h3>
                
                {/* Images */}
                {(entry.images && entry.images.filter(Boolean).length > 0) && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Images ({entry.images.filter(Boolean).length})</h4>
                    <div className="space-y-2">
                      {entry.images.filter(Boolean).map((image, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-2">
                            <span>{getFileIcon(image)}</span>
                            <span className="text-sm text-gray-700 truncate">
                              {image.split('/').pop()}
                            </span>
                          </div>
                          <a
                            href={image}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 text-sm"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Videos */}
                {(entry.videos && entry.videos.filter(Boolean).length > 0) && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Videos ({entry.videos.filter(Boolean).length})</h4>
                    <div className="space-y-2">
                      {entry.videos.filter(Boolean).map((video, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-2">
                            <span>{getFileIcon(video)}</span>
                            <span className="text-sm text-gray-700 truncate">
                              {video.split('/').pop()}
                            </span>
                          </div>
                          <a
                            href={video}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 text-sm"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Documents */}
                {(entry.files && entry.files.filter(Boolean).length > 0) && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Documents ({entry.files.filter(Boolean).length})</h4>
                    <div className="space-y-2">
                      {entry.files.filter(Boolean).map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-2">
                            <span>{getFileIcon(file)}</span>
                            <span className="text-sm text-gray-700 truncate">
                              {file.split('/').pop()}
                            </span>
                          </div>
                          <a
                            href={file}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 text-sm"
                          >
                            Download
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(!entry.images || entry.images.length === 0) && 
                 (!entry.videos || entry.videos.length === 0) && 
                 (!entry.files || entry.files.length === 0) && (
                  <p className="text-gray-500 text-sm italic">No files attached</p>
                )}
              </div>

              {/* Entry Info */}
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Entry Information</h3>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created</dt>
                    <dd className="text-sm text-gray-900">{formatDate(entry.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                    <dd className="text-sm text-gray-900">{formatDate(entry.updatedAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Status</dt>
                    <dd>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          entry.isPublished
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {entry.isPublished ? "Published" : "Draft"}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Creator</dt>
                    <dd className="text-sm text-gray-900">{entry.creator?.name || entry.creator?.email}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewEntryPage;
