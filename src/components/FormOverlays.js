'use client';
import { motion, AnimatePresence } from 'framer-motion';
import EventAddForm from "@/components/EventAddForm.js";
import EventStatus from "@/components/EventStatus.js";
import NotificationAddForm from "@/components/NotificationAddForm.js";
import { formOverlayVariants } from '@/styles/views.js';

export default function FormOverlays({
                                         eventStatusProps,
                                         eventFormProps,
                                         notificationFormProps
                                     }) {
    return (
        <>
            <AnimatePresence>
                <motion.div
                    className={`form-container ${eventStatusProps.show ? 'form-active' : 'form-hidden'}`}
                    variants={formOverlayVariants}
                    animate={eventStatusProps.show ? 'active' : 'inactiveTop'}
                >
                    <EventStatus
                        setShowEventStatus={eventStatusProps.onClose}
                        event={eventStatusProps.event}
                        onCheck={eventStatusProps.onCheck}
                        onX={eventStatusProps.onX}
                    />
                </motion.div>
            </AnimatePresence>

            <AnimatePresence>
                <motion.div
                    className={`form-container ${eventFormProps.show ? 'form-active' : 'form-hidden'}`}
                    variants={formOverlayVariants}
                    animate={eventFormProps.show ? 'active' : 'inactiveTop'}
                >
                    <EventAddForm
                        formData={eventFormProps.formData}
                        onFormDataChange={eventFormProps.onChange}
                        onSubmit={eventFormProps.onSubmit}
                        onSelectLocationFromMap={eventFormProps.onSelectLocation}
                        isSubmitting={eventFormProps.isSubmitting}
                    />
                </motion.div>
            </AnimatePresence>

            <AnimatePresence>
                <motion.div
                    className={`form-container ${notificationFormProps.show ? 'form-active' : 'form-hidden'}`}
                    variants={formOverlayVariants}
                    animate={notificationFormProps.show ? 'active' : 'inactiveTop'}
                >
                    <NotificationAddForm
                        formData={notificationFormProps.formData}
                        onFormDataChange={notificationFormProps.onChange}
                        onSubmitNotification={notificationFormProps.onSubmitNotification}
                        onSubmitRemoveNotification={notificationFormProps.onSubmitRemoveNotification}
                        isSubmitting={notificationFormProps.isSubmitting}
                    />
                </motion.div>
            </AnimatePresence>
        </>
    );
}