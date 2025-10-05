import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function AdminReview({ token }){
  const [courses,setCourses]=useState([])
  const [pendingCreators,setPendingCreators]=useState([])
  const load = async ()=>{
    if(!token) return;
    const [cr, ur] = await Promise.all([
      fetch(`${API}/courses/admin/submitted`, { headers:{ Authorization:`Bearer ${token}` } }),
      fetch(`${API}/users/admin/pending-creators`, { headers:{ Authorization:`Bearer ${token}` } })
    ])
    const cd = await cr.json(); const ud = await ur.json();
    setCourses(cd.items||[]); setPendingCreators(ud.items||[])
  }
  useEffect(()=>{ load() },[token])
  const approveCourse = async (id)=>{ await fetch(`${API}/courses/${id}/approve`, { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() } }); await load(); }
  const publish = async (id)=>{ await fetch(`${API}/courses/${id}/publish`, { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() } }); await load(); }
  const approveCreator = async (userId)=>{ await fetch(`${API}/users/admin/creator/${userId}/approve`, { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() } }); await load(); }
  return (
    <div>
      <h2 className="mb-3">Admin Review</h2>
      {!token && <p className="text-muted">Login as Admin.</p>}
      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">Pending Creator Applications</div>
            <ul className="list-group list-group-flush">
              {pendingCreators.map(u => (
                <li className="list-group-item d-flex justify-content-between align-items-center" key={u.id}>
                  <span>{u.name} ({u.email})</span>
                  <button className="btn btn-outline-success btn-sm" onClick={()=>approveCreator(u.id)}>Approve</button>
                </li>
              ))}
              {pendingCreators.length===0 && <li className="list-group-item text-muted">None</li>}
            </ul>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">Submitted Courses</div>
            <ul className="list-group list-group-flush">
              {courses.map(c => (
                <li className="list-group-item d-flex justify-content-between align-items-center" key={c._id}>
                  <span>{c.title}</span>
                  <div>
                    <button className="btn btn-outline-primary btn-sm me-2" onClick={()=>approveCourse(c._id)}>Approve</button>
                    <button className="btn btn-success btn-sm" onClick={()=>publish(c._id)}>Publish</button>
                  </div>
                </li>
              ))}
              {courses.length===0 && <li className="list-group-item text-muted">None</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

function cryptoRandom(){
  return Math.random().toString(36).slice(2)+Date.now()
}


