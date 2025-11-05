import React, { useState, useEffect } from 'react';

export interface ReportModalTranslations {
  modalTitle: string;
  messageLabel: string;
  placeholder: string;
  cancelButton: string;
  sendButton: string;
  emailSubject: string;
}

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  translations: ReportModalTranslations;
}

const ReportIssueModal: React.FC<ReportIssueModalProps> = ({ isOpen, onClose, translations }) => {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);
  
  useEffect(() => {
    // Clear message when modal is opened
    if(isOpen) {
        setMessage('');
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSend = () => {
    const subject = encodeURIComponent(translations.emailSubject);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:dana45623@gmail.com?subject=${subject}&body=${body}`;
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-title"
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        <h2 id="report-issue-title" className="text-xl font-bold text-gray-800 mb-4">
          {translations.modalTitle}
        </h2>
        
        <div>
          <label htmlFor="issue-message" className="block text-sm font-medium text-gray-700 mb-2">
            {translations.messageLabel}
          </label>
          <textarea
            id="issue-message"
            rows={6}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder={translations.placeholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          ></textarea>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {translations.cancelButton}
          </button>
          <button
            onClick={handleSend}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
            disabled={!message.trim()}
          >
            {translations.sendButton}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportIssueModal;