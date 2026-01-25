'use client';
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import '@/styles/FormCard.css';

const NotificationAddForm = ({ onSubmitNotification, onSubmitRemoveNotification, isSubmitting }) => {
    const [notificationsAllowed, setNotificationsAllowed] = useState(false);
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [notificationsSupported, setNotificationsSupported] = useState(true);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const supported = ('Notification' in window) && ('serviceWorker' in navigator);
        setNotificationsSupported(supported);

        if (supported) {
            const permission = Notification.permission;
            setNotificationsAllowed(permission === 'granted');

            const storedValue = window.localStorage.getItem('userNotificationsEnabled');
            setNotificationsEnabled(storedValue === 'true' && permission === 'granted');
        }
    }, []);


    const getAnonymousId = () => {
        let uid = window.localStorage.getItem('notification_uid');
        if (!uid) {
            if (typeof crypto !== 'undefined' && crypto.randomUUID) {
                uid = crypto.randomUUID();
            } else {
                uid = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
            }
            window.localStorage.setItem('notification_uid', uid);
        }
        return uid;
    };

    const handleNotificationSubscribe = async () => {
        if (!notificationsSupported) {
            console.log("Notifications are not supported in this browser.");
            return;
        }

        if (!notificationsAllowed) {
            const permission = await Notification.requestPermission();
            setNotificationsAllowed(permission === 'granted');

            if (permission !== 'granted') {
                console.log("Notification permission not granted.");
                return;
            }
        }

        const uid = getAnonymousId();
        const anonymousData = {
            userId: uid,
        };

        const result = await onSubmitNotification(anonymousData);
        if (result && result.success) {
            setNotificationsEnabled(true);
            window.localStorage.setItem('userNotificationsEnabled', 'true');
        }
    }

    const handleNotificationUnsubscribe = async () => {
        if (!notificationsSupported) return;

        const uid = getAnonymousId();
        const anonymousData = {
            userId: uid
        };

        const result = await onSubmitRemoveNotification(anonymousData);
        if (result && result.success) {
            setNotificationsEnabled(false);
            window.localStorage.setItem('userNotificationsEnabled', 'false');
        }
    }

    const isButtonDisabled = () => {
        if (isSubmitting) return true;
        if (!notificationsSupported) return true;
        if (notificationsEnabled) return false; // Unsubscribe button should always be enabled
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied') return true;
        return false;
    }

    const getButtonText = () => {
        if (notificationsEnabled) {
            return 'Disable Notifications';
        }
        if (!notificationsSupported) {
            return 'Notifications Not Supported';
        }
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied') {
            return 'Notifications Blocked';
        }
        if (!notificationsAllowed) {
            return 'Enable Notifications (Allow Permission)';
        }
        return 'Enable Notifications';
    }

    return (
        <div className="event-input-container">
            <div className="event-input-form">
                <div className="form-header">
                    <h3 className="form-title">Get Notified</h3>
                    <div className="form-subtext">Enable push notifications to get updates on the latest events.</div>
                </div>

                <div className="form-group button">
                    <button
                        onClick={notificationsEnabled ? handleNotificationUnsubscribe : handleNotificationSubscribe}
                        disabled={isButtonDisabled()}
                        className={`submit-button ${notificationsEnabled ? 'unsubscribe' : ''}`}
                        type="button"
                    >
                        <div className="submit-button-pill">
                            {getButtonText()}
                        </div>
                    </button>
                </div>

                {typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied' && !notificationsEnabled && (
                    <p className="error-message" style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                        Notifications are blocked. Please enable them in your browser settings.
                    </p>
                )}
            </div>
        </div>
    );
};

NotificationAddForm.propTypes = {
    onSubmitNotification: PropTypes.func.isRequired,
    onSubmitRemoveNotification: PropTypes.func.isRequired,
    isSubmitting: PropTypes.bool
};

export default NotificationAddForm;