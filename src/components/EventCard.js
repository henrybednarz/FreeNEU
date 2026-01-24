'use client';
import React from 'react';
import PropTypes from 'prop-types';
import '@/styles/EventCard.css';
import { TYPE_COLORS } from '@/constants/eventTypes';

const EventCard = ({ event, onClick, isFocused, isClaimable }) => {
    const formatTimestamp = (timestamp) => {
        return new Date(timestamp).toLocaleString();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(event, isClaimable);
        }
    };

    return (
        <div
            className={`event-card ${isFocused ? 'focused' : ''} ${isClaimable ? 'claimable' : ''}`}
            onClick={() => onClick(event, isClaimable)}
            role="button"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            aria-label={`View details for ${event.name}`}
        >
            <div className="card-header" >
                <h3 className="card-title">{event.name}</h3>
                <span className={`card-type card-type-${TYPE_COLORS[event.type] || "blue"}`}>{event.type}</span>
            </div>
            <p className="card-description">{event.description}</p>
            <p className="card-address"><strong>Address:</strong> {event.address}</p>
            <p className="card-timestamp">
                <strong>Last Claimed:</strong> {formatTimestamp(event.last_claimed)}
            </p>
        </div>
    );
};

EventCard.propTypes = {
    event: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        name: PropTypes.string.isRequired,
        type: PropTypes.string,
        description: PropTypes.string,
        address: PropTypes.string,
        last_claimed: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }).isRequired,
    onClick: PropTypes.func.isRequired,
    isFocused: PropTypes.bool,
    isClaimable: PropTypes.bool
};

export default React.memo(EventCard);