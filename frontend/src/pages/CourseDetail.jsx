import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function CourseDetail({ token }){
  const { id } = useParams();
  const [course,setCourse]=useState(null); const [lessons,setLessons]=useState([])
  useEffect(()=>{ (async()=>{
    const r=await fetch(`${API}/courses/${id}`); const d=await r.json();
    setCourse(d.course); setLessons(d.lessons||[]);
  })() },[id])
  const enroll = async ()=>{
    const r = await fetch(`${API}/enrollments/enroll`, { method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() }, body: JSON.stringify({ courseId: id }) })
    await r.json();
  }
  if(!course) return <div>Loading...</div>
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="mb-0">{course.title}</h2>
          <p className="text-muted">{course.description}</p>
        </div>
        {token && <button className="btn btn-success" onClick={enroll}>Enroll</button>}
      </div>
      <h3 className="mb-2">Lessons</h3>
      <ol className="list-group list-group-numbered">
        {lessons.map(l => <li className="list-group-item" key={l._id}><Link to={`/learn/${l._id}`}>{l.title}</Link></li>)}
      </ol>
    </div>
  )
}

function cryptoRandom(){
  return Math.random().toString(36).slice(2)+Date.now()
}


