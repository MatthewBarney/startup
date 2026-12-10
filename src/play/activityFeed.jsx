import React from 'react';
import { GameNotifier } from './gameNotifier';

const MAX_EVENTS = 5;

export function ActivityFeed() {
  const [events, setEvents] = React.useState([]);

  React.useEffect(() => {
    function handleEvent(event) {
      setEvents((previous) => [event, ...previous].slice(0, MAX_EVENTS));
    }

    GameNotifier.addHandler(handleEvent);
    return () => GameNotifier.removeHandler(handleEvent);
  }, []);

  return (
    <div className="activity-feed">
      <h2>Activity</h2>
      {events.length === 0 ? (
        <p>Waiting for activity...</p>
      ) : (
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              <span className="event-time">{event.time.toLocaleTimeString()}</span>
              <span>{event.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
