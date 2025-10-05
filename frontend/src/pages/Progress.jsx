import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function Progress({ token }){
  const [items,setItems]=useState([])
  const [next,setNext]=useState(null)
  const load = async (offset=0)=>{
    if(!token) return;
    const r=await fetch(`${API}/enrollments/progress?limit=10&offset=${offset}`, { headers:{ Authorization:`Bearer ${token}` } });
    const d=await r.json();
    setItems(offset? [...items, ...(d.items||[])] : (d.items||[]))
    setNext(d.next_offset)
  }
  useEffect(()=>{ load(0) },[token])
  const issueCert = async (enrollmentId)=>{
    const r = await fetch(`${API}/enrollments/${enrollmentId}/certificate`, { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() } })
    const d = await r.json();
    if(d?.certificate?.serialHash){ alert(`Certificate issued: ${d.certificate.serialHash}`) }
  }
  return (
    <div>
      <h2 className="mb-3">My Progress</h2>
      {!token && <p className="text-muted">Login to view progress.</p>}
      <ul className="list-group mb-3">
        {items.map(e=> (
          <li className="list-group-item d-flex justify-content-between align-items-center" key={e._id}>
            <span>{e.course?.title} - {e.completed? 'Completed' : 'In progress'}</span>
            {e.completed && <button className="btn btn-outline-success btn-sm" onClick={()=>issueCert(e._id)}>Get Certificate</button>}
          </li>
        ))}
      </ul>
      {next!==null && <button className="btn btn-outline-primary" onClick={()=>load(next)}>Load more</button>}
    </div>
  )
}

function cryptoRandom(){
  return Math.random().toString(36).slice(2)+Date.now()
}


