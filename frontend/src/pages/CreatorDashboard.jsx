import React, { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function CreatorDashboard({ token }){
  const [courses,setCourses]=useState([])
  const [title,setTitle]=useState('New Course')
  const [description,setDescription]=useState('Course description')

  const load = async ()=>{
    if(!token) return; const r=await fetch(`${API}/courses/me/list`, { headers:{ Authorization:`Bearer ${token}` } }); const d=await r.json(); setCourses(d.items||[])
  }
  useEffect(()=>{ load() },[token])

  const createCourse = async ()=>{
    await fetch(`${API}/courses`, { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() }, body: JSON.stringify({ title, description }) });
    await load();
  }
  const submitCourse = async (id)=>{
    await fetch(`${API}/courses/${id}/submit`, { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() } });
    await load();
  }

  return (
    <div>
      <h2 className="mb-3">Creator Dashboard</h2>
      {!token && <p className="text-muted">Login as Creator.</p>}
      {token && <>
        <div className="card p-3 mb-3">
          <div className="row g-2 align-items-center">
            <div className="col-sm-4"><input className="form-control" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Course title" /></div>
            <div className="col-sm-6"><input className="form-control" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" /></div>
            <div className="col-sm-2 text-end"><button className="btn btn-success" onClick={createCourse}>Create Course</button></div>
          </div>
        </div>
        <ul className="list-group">
          {courses.map(c=> (
            <li className="list-group-item" key={c._id}>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <strong>{c.title}</strong> <span className="badge bg-secondary ms-2">{c.status}</span>
                </div>
                <div>
                  <button className="btn btn-outline-primary btn-sm" onClick={()=>submitCourse(c._id)}>Submit</button>
                </div>
              </div>
              <AddLesson token={token} courseId={c._id} />
            </li>
          ))}
        </ul>
      </>}
    </div>
  )
}

function AddLesson({ token, courseId }){
  const [title,setTitle]=useState('Lesson');
  const [content,setContent]=useState('Content');
  const [transcript,setTranscript]=useState('Transcript');
  const [order,setOrder]=useState(1);
  const add = async ()=>{
    await fetch(`${API}/lessons/course/${courseId}`, { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() }, body: JSON.stringify({ title, content, transcript, order: Number(order) }) })
  }
  return (
    <div className="row g-2 mt-2">
      <div className="col-sm-6"><input className="form-control" placeholder="Lesson title" value={title} onChange={e=>setTitle(e.target.value)} /></div>
      <div className="col-sm-3"><input className="form-control" placeholder="Order" type="number" value={order} onChange={e=>setOrder(e.target.value)} /></div>
      <div className="col-sm-3"><button className="btn btn-outline-success w-100" onClick={add}>Add Lesson</button></div>
    </div>
  )
}

function cryptoRandom(){
  return Math.random().toString(36).slice(2)+Date.now()
}


