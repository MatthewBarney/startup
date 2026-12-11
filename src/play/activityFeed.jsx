import React from 'react';
import { ConnectionStatus, GameNotifier } from './gameNotifier';

const MAX_EVENTS = 5;

const STATUS_TEXT = {
  [ConnectionStatus.Connected]: 'Connected',
  [ConnectionStatus.Connecting]: 'Connecting',
  [ConnectionStatus.Disconnected]: 'Disconnected',
};

export function ActivityFeed() {
  const [events, setEvents] = React.useState([]);
  const [status, setStatus] = React.useState(GameNotifier.getStatus());

  React.useEffect(() => {
    function handleEvent(event) {
      setEvents((previous) => [event, ...previous].slice(0, MAX_EVENTS));
    }

    GameNotifier.addStatusHandler(setStatus);
    GameNotifier.addHandler(handleEvent);
    setStatus(GameNotifier.getStatus());
    return () => {
      GameNotifier.removeHandler(handleEvent);
      GameNotifier.removeStatusHandler(setStatus);
    };
  }, []);

  return (
    <div className="activity-feed">
      <h2>Live Player Activity</h2>
      <p>
        Connection: <strong>{STATUS_TEXT[status]}</strong>
      </p>
      {events.length === 0 ? (
        <p>{status === ConnectionStatus.Connected ? 'No activity yet. Events from other players will appear here.' : 'No activity to show.'}</p>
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
