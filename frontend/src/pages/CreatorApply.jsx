import React, { useState } from 'react'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function CreatorApply({ token }){
  const [bio,setBio]=useState('I want to teach.');
  const submit = async ()=>{
    await fetch(`${API}/users/creator/apply`, { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() }, body: JSON.stringify({ bio }) })
  }
  return (
    <div>
      <h2 className="mb-3">Apply as Creator</h2>
      {!token && <p className="text-muted">Login first.</p>}
      {token && <div className="card p-3">
        <div className="mb-2">
          <label className="form-label">Bio</label>
          <textarea className="form-control" rows={4} value={bio} onChange={e=>setBio(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={submit}>Submit Application</button>
      </div>}
    </div>
  )
}

function cryptoRandom(){
  return Math.random().toString(36).slice(2)+Date.now()
}


