import { useState, useEffect, useCallback } from 'react';

export const useEmailForm = (showNotification) => {
    const [emailFormData, setEmailFormData] = useState({
        name: '',
        email: '',
    });

    useEffect(() => {
        const initialEmailFormState = {
            name: localStorage.getItem('userName') || '',
            email: localStorage.getItem('userEmail') || '',
        };
        setEmailFormData(initialEmailFormState);
    }, []);

    const [showEmailForm, setShowEmailForm] = useState(false);
    const [isSubmittingNotification, setIsSubmittingNotification] = useState(false);

    const resetEmailForm = useCallback(() => {
        setEmailFormData(emailFormData);
        setShowEmailForm(false);
    }, []);

    const openEmailForm = useCallback(() => {
        setShowEmailForm(true);
    }, []);

    const closeEmailForm = useCallback(() => {
        setShowEmailForm(false);
    }, []);

    const toggleEmailForm = useCallback(() => {
        setShowEmailForm(prev => !prev);
    }, []);

    const updateEmailForm = useCallback((updatedData) => {
        setEmailFormData(prev => ({ ...prev, ...updatedData }));
    }, []);

    function urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = atob(base64);
        return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
    }

    const unsubscribeNotification = useCallback(async (formData) => {
        if (isSubmittingNotification) return;
        setIsSubmittingNotification(true);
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
                localStorage.removeItem('userEmail'); // Cleanup legacy
                localStorage.removeItem('userName');  // Cleanup legacy
                localStorage.setItem('userNotificationsEnabled', 'false');
                if (showNotification) showNotification('Unsubscribed from notifications', 'success');
                closeEmailForm();
                return { success: true, message: data.message };
            } else {
                if (showNotification) showNotification(data.message || 'Failed to unsubscribe', 'error');
                return { success: false, message: data.message };
            }
        } catch (error) {
            if (showNotification) showNotification(error.message || 'Error unsubscribing', 'error');
            return { success: false, message: error };
        } finally {
            setIsSubmittingNotification(false);
        }

    }, [isSubmittingNotification, showNotification, closeEmailForm])

    const subscribeNotification = useCallback(async (formData) => {
        if (isSubmittingNotification) return;
        setIsSubmittingNotification(true);
        try {
            const perm = await Notification.requestPermission();
            if (perm !== 'granted') {
                setIsSubmittingNotification(false);
                if (showNotification) showNotification('Notification permission not granted', 'error');
                return { success: false, message: 'Notification permission not granted' };
            }
            const vapidResp = await fetch('/api/notifications?vapid=public');
            if (!vapidResp.ok) {
                setIsSubmittingNotification(false);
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
                    // Optional chains for legacy or future support
                    email: formData.email,
                    name: formData.name,
                }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('userNotificationsEnabled', 'true');
                if (showNotification) showNotification('Subscribed to notifications', 'success');
                closeEmailForm();
                return { success: true, message: data.message };
            } else {
                if (showNotification) showNotification(data.message || 'Failed to subscribe', 'error');
                return { success: false, message: data.message }
            }
        } catch (error) {
            console.error('Error submitting email:', error);
            if (showNotification) showNotification(error.message || 'Error subscribing', 'error');
            return { success: false, message: error };
        } finally {
            setIsSubmittingNotification(false);
        }
    }, [isSubmittingNotification, showNotification, closeEmailForm]);

    return {
        emailFormData,
        showEmailForm,
        isSubmittingNotification,
        setIsSubmittingNotification,
        openEmailForm,
        closeEmailForm,
        toggleEmailForm,
        resetEmailForm,
        subscribeNotification,
        unsubscribeNotification,
        updateEmailForm,
    };
};