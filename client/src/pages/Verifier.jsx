import React, { useState } from 'react';
import { verify } from '../api';

export default function Verifier(){
  const [serverSeed, setServerSeed] = useState('');
  const [clientSeed, setClientSeed] = useState('');
  const [nonce, setNonce] = useState('');
  const [dropColumn, setDropColumn] = useState(6);
  const [roundId, setRoundId] = useState('');
  const [res, setRes] = useState(null);

  async function handleVerify() {
    try {
      const r = await verify({ serverSeed, clientSeed, nonce, dropColumn, roundId });
      setRes(r);
    } catch (e) { setRes({ error: e.message }); }
  }

  return (
    <div>
      <h2>Verifier</h2>
      <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
        <input placeholder="serverSeed" value={serverSeed} onChange={e=>setServerSeed(e.target.value)} style={{width:420}}/>
        <input placeholder="clientSeed" value={clientSeed} onChange={e=>setClientSeed(e.target.value)} />
        <input placeholder="nonce" value={nonce} onChange={e=>setNonce(e.target.value)} />
        <input type="number" value={dropColumn} onChange={e=>setDropColumn(Number(e.target.value))} />
        <input placeholder="roundId (optional)" value={roundId} onChange={e=>setRoundId(e.target.value)} />
        <button onClick={handleVerify}>Verify</button>
      </div>

      <div style={{marginTop:20}}>
        <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(res, null, 2)}</pre>
      </div>
    </div>
  );
}
