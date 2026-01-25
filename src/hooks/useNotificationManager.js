import { useState, useCallback } from 'react';

export const useNotificationManager = (showNotification) => {
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const openNotificationModal = useCallback(() => {
        setShowNotificationModal(true);
    }, []);

    const closeNotificationModal = useCallback(() => {
        setShowNotificationModal(false);
    }, []);

    const toggleNotificationModal = useCallback(() => {
        setShowNotificationModal(prev => !prev);
    }, []);

    function urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = atob(base64);
        return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
    }

    const unsubscribe = useCallback(async (formData) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/notifications/', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: formData.userId,
                }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('userNotificationsEnabled', 'false');
                if (showNotification) showNotification('Unsubscribed from notifications', 'success');
                closeNotificationModal();
                return { success: true, message: data.message };
            } else {
                if (showNotification) showNotification(data.message || 'Failed to unsubscribe', 'error');
                return { success: false, message: data.message };
            }
        } catch (error) {
            if (showNotification) showNotification(error.message || 'Error unsubscribing', 'error');
            return { success: false, message: error };
        } finally {
            setIsSubmitting(false);
        }

    }, [isSubmitting, showNotification, closeNotificationModal])

    const subscribe = useCallback(async (formData) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const perm = await Notification.requestPermission();
            if (perm !== 'granted') {
                setIsSubmitting(false);
                if (showNotification) showNotification('Notification permission not granted', 'error');
                return { success: false, message: 'Notification permission not granted' };
            }
            const vapidResp = await fetch('/api/notifications?vapid=public');
            if (!vapidResp.ok) {
                setIsSubmitting(false);
                if (showNotification) showNotification('Failed to fetch VAPID keys', 'error');
                return { success: false, message: 'Failed to fetch VAPID public key' };
            }
            const vapidJson = await vapidResp.json();
            const publicKey = vapidJson.publicKey;
            const reg = await navigator.serviceWorker.ready;
            const subscription = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey),
            });

            const response = await fetch('/api/notifications/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: formData.userId,
                    subscription,
                }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('userNotificationsEnabled', 'true');
                if (showNotification) showNotification('Subscribed to notifications', 'success');
                closeNotificationModal();
                return { success: true, message: data.message };
            } else {
                if (showNotification) showNotification(data.message || 'Failed to subscribe', 'error');
                return { success: false, message: data.message }
            }
        } catch (error) {
            console.error('Error submitting subscription:', error);
            if (showNotification) showNotification(error.message || 'Error subscribing', 'error');
            return { success: false, message: error };
        } finally {
            setIsSubmitting(false);
        }
    }, [isSubmitting, showNotification, closeNotificationModal]);

    return {
        showNotificationModal,
        isSubmitting,
        openNotificationModal,
        closeNotificationModal,
        toggleNotificationModal,
        subscribe,
        unsubscribe,
    };
};
