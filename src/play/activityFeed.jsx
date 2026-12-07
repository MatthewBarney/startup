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
      <h2>Simulated remote activity</h2>
      <p className="small fst-italic">These events are simulated by a timer in your browser. No other real players are connected. Real-time multiplayer will use WebSockets in a future deliverable.</p>
      {events.length === 0 ? (
        <p>Waiting for simulated events...</p>
      ) : (
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              <span className="event-time">{event.time.toLocaleTimeString()}</span>
              <span>[Simulated] {event.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
