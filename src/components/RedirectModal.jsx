import React from 'react';
import './RedirectModal.css';

function RedirectModal({ isOpen, message, onConfirm }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-box">
                <div className="modal-header">
                    <span className="modal-title">SYSTEM ALERT</span>
                </div>
                <div className="modal-content">
                    <p className="modal-message">{message}</p>
                </div>
                <div className="modal-footer">
                    <button className="modal-button" onClick={onConfirm}>
                        [ YES ]
                    </button>
                </div>
            </div>
        </div>
    );
}

export default RedirectModal;