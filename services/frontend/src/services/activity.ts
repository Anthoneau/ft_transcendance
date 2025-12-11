import { apiFetch } from '../services/api.js';

const HEARTBEAT_INTERVAL = 5000;

export function startActivityHeartbeat() {
  const tick = async () => {
	if (document.visibilityState !== 'visible') return;

	try {
	  const res = await apiFetch('/users/activity', { method: 'POST' });
	} catch (err) {
	  console.error('[heartbeat] failed', err);
	}
  };

  tick();

  setInterval(tick, HEARTBEAT_INTERVAL);
}