'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import '@/styles/SwitchSelector.css';

const SwitchSelector = ({ option1, option2, onSwitch, defaultSelected, value, setShowForm }) => {
    const isControlled = value !== undefined;
    const [internalSelection, setInternalSelection] = useState(defaultSelected || option1);

    const selectedOption = isControlled ? value : internalSelection;

    const handleSwitch = (option) => {
        if (option === selectedOption) return;

        if (!isControlled) {
            setInternalSelection(option);
        }

        if (onSwitch) {
            onSwitch(option);
        }

        if (setShowForm) {
            setShowForm(false);
        }
    };

    const tweenTransition = {
        type: "tween",
        duration: 0.5,
        ease: "easeInOut",
    };

    return (
        <div className="switch-container">
            <button
                className={`switch-button ${selectedOption === option1 ? 'active' : ''}`}
                onClick={() => handleSwitch(option1)}
                type="button"
            >
                <motion.span
                    className="switch-text"
                    animate={{ color: selectedOption === option1 ? 'var(--font-color-light)' : 'var(--font-color-dark)' }}
                    transition={tweenTransition}
                >
                    {option1}
                </motion.span>
                {selectedOption === option1 && (
                    <motion.div
                        className="active-pill"
                        layoutId="active-pill"
                        transition={tweenTransition}
                    />
                )}
            </button>
            <button
                className={`switch-button ${selectedOption === option2 ? 'active' : ''}`}
                onClick={() => handleSwitch(option2)}
                type="button"
            >
                <motion.span
                    className="switch-text"
                    animate={{ color: selectedOption === option2 ? 'var(--font-color-light)' : 'var(--font-color-dark)' }}
                    transition={tweenTransition}
                >
                    {option2}
                </motion.span>
                {selectedOption === option2 && (
                    <motion.div
                        className="active-pill"
                        layoutId="active-pill"
                        transition={tweenTransition}
                    />
                )}
            </button>
        </div>
    );
};

export default SwitchSelector;