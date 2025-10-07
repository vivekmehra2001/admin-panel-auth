"use client";

import React, { useState, useEffect } from "react";

const DebugEntriesPage = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/entries", {
        credentials: "include",
      });
      const data = await response.json();
      console.log("Entries API Response:", data);
      setEntries(data.data || []);
    } catch (error) {
      console.error("Error loading entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const testUpload = async () => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("images", file);

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const result = await response.json();
        console.log("Upload Response:", result);
      } catch (error) {
        console.error("Upload Error:", error);
      }
    };
    fileInput.click();
  };

  const testCreateEntry = async () => {
    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          title: "Debug Test Entry",
          description: "Testing file uploads",
          images: ["/uploads/images/test.jpg"],
          videos: [],
          files: [],
          tags: ["debug"],
          categoryId: null,
        }),
      });
      const result = await response.json();
      console.log("Create Entry Response:", result);
      loadEntries();
    } catch (error) {
      console.error("Create Entry Error:", error);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Debug Entries</h1>
        
        <div className="space-y-4 mb-8">
          <button
            onClick={loadEntries}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load Entries"}
          </button>
          
          <button
            onClick={testUpload}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Test Upload
          </button>
          
          <button
            onClick={testCreateEntry}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
          >
            Test Create Entry
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Entries ({entries.length}):</h2>
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="border p-4 rounded">
                <h3 className="font-semibold">{entry.title}</h3>
                <p className="text-gray-600">{entry.description}</p>
                <div className="mt-2">
                  <p><strong>Images:</strong> {JSON.stringify(entry.images)}</p>
                  <p><strong>Videos:</strong> {JSON.stringify(entry.videos)}</p>
                  <p><strong>Files:</strong> {JSON.stringify(entry.files)}</p>
                  <p><strong>Tags:</strong> {JSON.stringify(entry.tags)}</p>
                </div>
                <div className="mt-2">
                  {entry.images && entry.images.length > 0 && (
                    <div>
                      <strong>Image Links:</strong>
                      {entry.images.map((img, idx) => (
                        <div key={idx}>
                          <a href={img} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {img}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugEntriesPage;
