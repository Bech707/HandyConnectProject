import React from 'react';

const AttachmentsSection = ({ formData, handleFileUpload, removeAttachment }) => {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-100">
      <h2 className="text-2xl font-bold text-[rgb(6,41,70)] mb-6 flex items-center">
        <span className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mr-3">
          <span className="text-white font-bold">4</span>
        </span>
        Attachments (Optional)
      </h2>
      
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Upload Images or Documents
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
          <input
            type="file"
            multiple
            accept="image/*,.pdf"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-purple-600 text-2xl">📎</span>
            </div>
            <p className="text-gray-600 mb-2">Click to upload files</p>
            <p className="text-sm text-gray-500">Images (PNG, JPG) or PDF files</p>
          </label>
        </div>
        
        {/* Uploaded Files */}
        {formData.attachments.length > 0 && (
          <div className="mt-4 space-y-2">
            {formData.attachments.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <span className="text-purple-600">📄</span>
                  <span className="text-sm text-gray-700">{file.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AttachmentsSection;
