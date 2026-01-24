'use client';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import PropTypes from 'prop-types';
import 'leaflet/dist/leaflet.css';
import { EVENT_TYPES } from '@/constants/eventTypes';

// Fix for default markers in Leaflet with Webpack/Next.js
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const ICON_SIZE = [75, 75]
const ICON_ANCHOR = [38, 75]

const createIcon = (url) => new L.Icon({
    iconUrl: url,
    iconSize: ICON_SIZE,
    iconAnchor: ICON_ANCHOR,
});

const eventIcon = createIcon('/assets/green_icon.png');
const foodIcon = createIcon('/assets/orange_icon.png');
const drinkIcon = createIcon('/assets/blue_icon.png');
const giftIcon = createIcon('/assets/purple_icon.png');
const balloonIcon = createIcon('/assets/red_icon.png');

const TYPE_FLAGS = {
    [EVENT_TYPES.FOOD]: foodIcon,
    [EVENT_TYPES.DRINK]: drinkIcon,
    [EVENT_TYPES.EVENT]: balloonIcon,
    [EVENT_TYPES.GIFT]: giftIcon,
    [EVENT_TYPES.OTHER]: eventIcon
}

export default function EventPins({ events, onPinClick, focusedEvent }) {
    return (
        <>
            {events.map((event) => (
                <Marker
                    key={event.id}
                    position={[event.latitude, event.longitude]}
                    icon={TYPE_FLAGS[event.type] || eventIcon}
                    eventHandlers={{
                        click: () => onPinClick(event),
                    }}
                >
                </Marker>
            ))}
        </>
    );
}

EventPins.propTypes = {
    events: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        latitude: PropTypes.number.isRequired,
        longitude: PropTypes.number.isRequired,
        type: PropTypes.string
    })).isRequired,
    onPinClick: PropTypes.func.isRequired,
    focusedEvent: PropTypes.object
};
