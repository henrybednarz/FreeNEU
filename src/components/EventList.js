'use client';
import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import EventCard from './EventCard';
import '@/styles/EventList.css';

function isClaimable(event, userLocation) {
    if (!userLocation) return false;
    const userLat = userLocation[0];
    const userLng = userLocation[1];

    const dlt = event.latitude - userLat;
    const dln = event.longitude - userLng;
    return (Math.sqrt(dlt * dlt + dln * dln) < 0.003);
}

const EventList = ({ events, focusedEvent, onCardClick, userLocation }) => {

    const sortedEvents = useMemo(() => {
        const sorted = [...events];
        sorted.sort((a, b) => {
            if (focusedEvent) {
                if (a.id === focusedEvent.id) return -1;
                if (b.id === focusedEvent.id) return 1;
            }

            const aIsClaimable = isClaimable(a, userLocation);
            const bIsClaimable = isClaimable(b, userLocation);

            return Number(bIsClaimable) - Number(aIsClaimable);
        });
        return sorted;
    }, [events, focusedEvent, userLocation]);


    return (
        <div className="event-list-wrapper">
            <div className="event-list-header">
                What's Going On
            </div>
            <div className="event-list-items">
                {sortedEvents.length > 0 ? (
                    sortedEvents.map((event) => (
                        <EventCard
                            key={event.id}
                            event={event}
                            onClick={onCardClick}
                            isClaimable={isClaimable(event, userLocation)}
                            isFocused={focusedEvent && focusedEvent.id === event.id}
                        />
                    ))
                ) : (
                    <div className="event-list-no-events">lowkey nothing</div>
                )}
            </div>
        </div>
    );
};

EventList.propTypes = {
    events: PropTypes.array.isRequired,
    focusedEvent: PropTypes.object,
    onCardClick: PropTypes.func.isRequired,
    userLocation: PropTypes.arrayOf(PropTypes.number)
};

export default EventList;