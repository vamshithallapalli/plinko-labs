import React, { useState } from 'react';
import { commitRound, startRound, revealRound, getRound } from '../api';
import Board from '../components/Board';

export default function Game(){
  const [roundInfo, setRoundInfo] = useState(null);
  const [clientSeed, setClientSeed] = useState('guest-seed');
  const [dropColumn, setDropColumn] = useState(6);
  const [bet, setBet] = useState(100);
  const [roundResult, setRoundResult] = useState(null);

  async function handleCreate() {
    const commit = await commitRound();
    setRoundInfo(commit);
    setRoundResult(null);
  }

  async function handleStart() {
    if (!roundInfo?.roundId) return alert('Create a round first (commit).');
    const res = await startRound(roundInfo.roundId, { clientSeed, betCents: bet, dropColumn });
    setRoundResult(res);
    // fetch round full details
    const full = await getRound(roundInfo.roundId);
    setRoundInfo(prev => ({...prev, nonce: full.nonce}));
  }

  async function handleReveal() {
    if (!roundInfo?.roundId) return;
    // in demo we ask server to reveal - it already had seed optionally; here we ask no seed (server reveals)
    const r = await revealRound(roundInfo.roundId, null);
    alert('Revealed: serverSeed stored on server');
  }

  return (
    <div>
      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <button onClick={handleCreate}>Create Round (commit)</button>
        <button onClick={handleStart}>Start Round</button>
        <button onClick={handleReveal}>Reveal</button>
        <div>
          <label>Client Seed: <input value={clientSeed} onChange={e=>setClientSeed(e.target.value)} /></label>
        </div>
        <div>
          <label>Drop Column: <input type="number" min="0" max="12" value={dropColumn} onChange={e=>setDropColumn(Number(e.target.value))} /></label>
        </div>
        <div>
          <label>Bet: <input type="number" min="1" value={bet} onChange={e=>setBet(Number(e.target.value))} /></label>
        </div>
      </div>

      <hr />

      <div style={{display:'flex',gap:20}}>
        <div style={{flex:1}}>
          <h3>Board</h3>
          <Board rows={12} dropColumn={dropColumn} path={roundResult?.pathJson} />
        </div>

        <div style={{width:360}}>
          <h3>Round Info</h3>
          <pre style={{whiteSpace:'pre-wrap',fontSize:13}}>
            {JSON.stringify(roundInfo, null, 2)}
          </pre>

          <h3>Result</h3>
          <pre style={{whiteSpace:'pre-wrap',fontSize:13}}>
            {JSON.stringify(roundResult, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
