"use client";

import React, { useState, useEffect } from "react";

const TestAPIPage = () => {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const testAuth = async () => {
    setLoading(true);
    setResult("Testing authentication...");
    
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      });
      
      const data = await response.json();
      setResult(`Auth Response: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      setResult(`Auth Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testEntries = async () => {
    setLoading(true);
    setResult("Testing entries API...");
    
    try {
      const response = await fetch("/api/entries", {
        method: "GET",
        credentials: "include",
      });
      
      const data = await response.json();
      setResult(`Entries Response: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      setResult(`Entries Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testCreateEntry = async () => {
    setLoading(true);
    setResult("Testing create entry...");
    
    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          title: "Test Entry",
          description: "This is a test entry",
          isPublished: false,
          images: [],
          videos: [],
          files: [],
          tags: ["test"],
          categoryId: null
        }),
      });
      
      const data = await response.json();
      setResult(`Create Entry Response: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      setResult(`Create Entry Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">API Test Page</h1>
        
        <div className="space-y-4 mb-8">
          <button
            onClick={testAuth}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Test Authentication
          </button>
          
          <button
            onClick={testEntries}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
          >
            Test Get Entries
          </button>
          
          <button
            onClick={testCreateEntry}
            disabled={loading}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:opacity-50"
          >
            Test Create Entry
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Test Results:</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {result || "Click a button to test the API"}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default TestAPIPage;
