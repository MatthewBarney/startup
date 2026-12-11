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
      <p className="small fst-italic">This feed shows activity from other connected players. Your own activity is not listed.</p>
      {status !== ConnectionStatus.Connected && (
        <p role="status" className="small text-warning">
          {status === ConnectionStatus.Connecting
            ? 'Connecting to live activity. You can keep playing.'
            : 'Live activity is disconnected and will reconnect when possible. You can keep playing.'}
        </p>
      )}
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
