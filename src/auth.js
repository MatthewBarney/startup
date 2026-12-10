import { waitForPendingWrites } from './gameApi';
import { GameNotifier } from './play/gameNotifier';

const UNAVAILABLE_MESSAGE = 'The service is unavailable. Please try again later.';

export async function fetchCurrentUser() {
  try {
    const response = await fetch('/api/auth/me');
    if (!response.ok) return null;
    const user = await response.json();
    return typeof user.username === 'string' ? user.username : null;
  } catch {
    return null;
  }
}

export async function sendAuthRequest(path, username, password) {
  try {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const body = await response.json().catch(() => ({}));
    if (response.ok && typeof body.username === 'string') {
      return { username: body.username };
    }
    if (response.status >= 500 || !body.msg) {
      return { error: UNAVAILABLE_MESSAGE };
    }
    return { error: body.msg };
  } catch {
    return { error: UNAVAILABLE_MESSAGE };
  }
}

export async function logoutUser() {
  try {
    await waitForPendingWrites();
    const response = await fetch('/api/auth/logout', { method: 'DELETE' });
    if (response.ok) GameNotifier.disconnect();
    return response.ok;
  } catch {
    return false;
  }
}
