import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export async function commitRound() {
  const r = await axios.post(`${API_BASE}/rounds/commit`);
  return r.data;
}

export async function startRound(roundId, { clientSeed, betCents, dropColumn }) {
  const r = await axios.post(`${API_BASE}/rounds/${roundId}/start`, { clientSeed, betCents, dropColumn });
  return r.data;
}

export async function revealRound(roundId, serverSeed) {
  const r = await axios.post(`${API_BASE}/rounds/${roundId}/reveal`, { serverSeed });
  return r.data;
}

export async function getRound(roundId) {
  const r = await axios.get(`${API_BASE}/rounds/${roundId}`);
  return r.data;
}

export async function verify({ serverSeed, clientSeed, nonce, dropColumn, roundId }) {
  const params = new URLSearchParams({ serverSeed, clientSeed, nonce, dropColumn, roundId });
  const r = await axios.get(`${API_BASE}/verify?${params.toString()}`);
  return r.data;
}
