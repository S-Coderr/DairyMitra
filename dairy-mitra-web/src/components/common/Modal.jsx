import React from 'react';
import ReactModal from 'react-modal';

// For accessibility
if (typeof document !== 'undefined') {
  ReactModal.setAppElement('#root');
}

export default function Modal({ isOpen, onRequestClose, title, children }) {
  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      className="bg-white rounded-lg shadow-xl w-full max-w-md mx-auto mt-24 p-0 outline-none"
      overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start z-50"
    >
      <div className="flex justify-between items-center border-b p-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <button onClick={onRequestClose} className="text-gray-500 hover:text-gray-700 text-2xl leading-none">&times;</button>
      </div>
      <div className="p-4">
        {children}
      </div>
    </ReactModal>
  );
}
