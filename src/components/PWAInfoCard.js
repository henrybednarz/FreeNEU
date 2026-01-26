import React from 'react';
import '@/styles/FormCard.css';
import '@/styles/PWAInfoCard.css';

const PWAInfoCard = ({ onClose }) => {
    return (
        <div className="pwa-card">
            <div className="form-header">
                <h3 className="form-title">Install FreeNEU App</h3>
                <div className="subtitle-text">
                    Add <strong>FreeNEU</strong> to your home screen for the best experience with full-screen browsing and instant access.
                </div>
                <div className="divider-container">
                    <hr />
                </div>

                <div className="steps-container">
                    <div className="instruction-step">
                        <span className="step-number">1.</span>
                        <span className="step-text">
                            Tap the <strong>Share</strong> button
                            <svg
                                className="share-icon-inline"
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                                <polyline points="16 6 12 2 8 6"></polyline>
                                <line x1="12" y1="2" x2="12" y2="15"></line>
                            </svg>
                            in your browser menu.
                        </span>
                    </div>

                    <div className="instruction-step">
                        <span className="step-number">2.</span>
                        <span className="step-text">
                            Select <strong>"Add to Home Screen"</strong> from the options.
                        </span>
                    </div>

                    <div className="home-screen-reference">
                        <div className="add-to-home-button">
                            <span className="add-to-home-text">Add to Home Screen</span>
                            <span className="add-to-home-icon">
                                <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                    <path d="M12 10v4"></path>
                                    <path d="M10 12h4"></path>
                                </svg>
                            </span>
                        </div>
                    </div>

                    <div className="instruction-step">
                        <span className="step-number">3.</span>
                        <span className="step-text">Confirm by tapping <strong>"Add"</strong> in the top corner.</span>
                    </div>
                </div>

                <div className="dismiss-container">
                    <button className="dismiss-btn" onClick={onClose}>
                        No thanks
                    </button>
                </div>
            </div>
        </div>
    )
}

export default PWAInfoCard;