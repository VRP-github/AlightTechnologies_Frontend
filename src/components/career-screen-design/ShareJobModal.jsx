import React, { useState } from 'react';

const ShareJobModal = ({ isOpen, onClose, url }) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full border border-slate-700 shadow-2xl relative">
        <h3 className="text-xl font-bold text-white mb-4">Share this Job</h3>
        <div className="flex items-center mb-6">
          <input
            type="text"
            value={url}
            readOnly
            className="flex-1 bg-slate-700 border border-slate-600 rounded-l-xl px-4 py-2 text-white focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="bg-[#4E4FEB] hover:bg-blue-600 text-white font-bold px-4 py-2 rounded-r-xl transition ml-2"
          >
            Copy
          </button>
        </div>
        {copied && (
          <div className="mb-4 text-green-400 text-center font-semibold animate-in fade-in duration-200">Link copied!</div>
        )}
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="bg-slate-600 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareJobModal;
