import { API_ENDPOINTS } from "../config/api";

// File upload utility functions
export const fileService = {
  /**
   * Upload single file
   */
  uploadSingle: async (
    file,
    uploadedBy,
    claimId = null,
    category = "general"
  ) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("uploadedBy", uploadedBy);
    if (claimId) formData.append("claimId", claimId);
    formData.append("category", category);

    const response = await fetch(API_ENDPOINTS.UPLOAD.SINGLE, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Upload multiple files
   */
  uploadMultiple: async (
    files,
    uploadedBy,
    claimId = null,
    category = "general"
  ) => {
    const formData = new FormData();

    // Append each file
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    formData.append("uploadedBy", uploadedBy);
    if (claimId) formData.append("claimId", claimId);
    formData.append("category", category);

    const response = await fetch(API_ENDPOINTS.UPLOAD.MULTIPLE, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Download file using filename (preferred method)
   */
  downloadFile: async (fileId, fileName) => {
    try {
      // Use filename-based download if fileName is available
      const url = fileName
        ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(fileName)
        : API_ENDPOINTS.UPLOAD.DOWNLOAD(fileId);

      const response = await fetch(url);

      if (!response.ok) {
        // Check if this might be a legacy file
        if (response.status === 404 && fileName) {
          throw new Error(
            `Legacy file '${fileName}' cannot be downloaded. This file was uploaded using an older system and is no longer available.`
          );
        }

        const errorMsg = `Download failed: ${response.status} ${response.statusText}`;
        throw new Error(errorMsg);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = fileName || "download";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(objectUrl);
      document.body.removeChild(a);
    } catch (error) {
      console.error(`Error downloading file ${fileName}:`, error.message);
      throw error; // Re-throw so components can handle it
    }
  },

  /**
   * Get file preview URL using filename
   */
  getFilePreviewUrl: (fileName) => {
    return fileName ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(fileName) : null;
  },

  /**
   * Get file info
   */
  getFileInfo: async (fileId) => {
    const response = await fetch(API_ENDPOINTS.UPLOAD.INFO(fileId));

    if (!response.ok) {
      throw new Error(`Failed to get file info: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Get files by claim ID
   */
  getFilesByClaimId: async (claimId) => {
    try {
      const url = API_ENDPOINTS.UPLOAD.BY_CLAIM(claimId);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });


      if (!response.ok) {
        console.error(
          `FileService: HTTP error ${response.status}: ${response.statusText}`
        );

        // Try to get error details from response
        try {
          const errorText = await response.text();
          console.error(`FileService: Error response body:`, errorText);
        } catch (e) {
          console.error(`FileService: Could not read error response body`);
        }

        throw new Error(
          `Failed to get files: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      // Handle different response formats
      const files = Array.isArray(data) ? data : data?.data || data || [];

      return files;
    } catch (error) {
      console.error(
        `FileService: Error fetching files for claim ${claimId}:`,
        error
      );
      throw error;
    }
  },

  /**
   * Get evidence files by claim ID
   */
  getEvidenceFilesByClaimId: async (claimId) => {
    try {
      const url = API_ENDPOINTS.UPLOAD.EVIDENCE_BY_CLAIM(claimId);
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(
          `Failed to get evidence files: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      return Array.isArray(data) ? data : data?.data || data || [];
    } catch (error) {
      console.error(
        `FileService: Error fetching evidence files for claim ${claimId}:`,
        error
      );
      throw error;
    }
  },

  /**
   * Get resolution files by claim ID
   */
  getResolutionFilesByClaimId: async (claimId) => {
    try {
      const url = API_ENDPOINTS.UPLOAD.RESOLUTION_BY_CLAIM(claimId);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(
          `Failed to get resolution files: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      return Array.isArray(data) ? data : data?.data || data || [];
    } catch (error) {
      console.error(
        `FileService: Error fetching resolution files for claim ${claimId}:`,
        error
      );
      throw error;
    }
  },

  /**
   * Get files by category
   */
  getFilesByCategory: async (category) => {
    const response = await fetch(API_ENDPOINTS.UPLOAD.BY_CATEGORY(category));

    if (!response.ok) {
      throw new Error(`Failed to get files: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Delete file
   */
  deleteFile: async (fileId) => {
    const response = await fetch(API_ENDPOINTS.UPLOAD.DELETE(fileId), {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Format file size for display
   */
  formatFileSize: (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  },

  /**
   * Get file extension
   */
  getFileExtension: (filename) => {
    return filename.slice(((filename.lastIndexOf(".") - 1) >>> 0) + 2);
  },

  /**
   * Check if file type is allowed
   */
  isFileTypeAllowed: (file, allowedTypes = []) => {
    if (allowedTypes.length === 0) return true;
    const fileType = file.type.toLowerCase();
    const fileExtension = fileService.getFileExtension(file.name).toLowerCase();

    return allowedTypes.some(
      (type) =>
        fileType.includes(type.toLowerCase()) ||
        fileExtension === type.replace(".", "").toLowerCase()
    );
  },

  /**
   * Check file size limit
   */
  isFileSizeValid: (file, maxSizeInMB = 5) => {
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    return file.size <= maxSizeInBytes;
  },

  /**
   * Test backend connectivity
   */
  testBackendConnection: async () => {
    try {
      const response = await fetch(`${API_ENDPOINTS.UPLOAD.ALL}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      return response.ok;
    } catch (error) {
      console.error("FileService: Backend connection test failed:", error);
      return false;
    }
  },
};
