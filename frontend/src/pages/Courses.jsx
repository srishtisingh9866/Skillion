import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function Courses({ token }){
  const [courses,setCourses]=useState([]); const [next,setNext]=useState(null)
  const load = async (offset=0)=>{
    const r = await fetch(`${API}/courses?limit=10&offset=${offset}`)
    const d = await r.json();
    setCourses(offset? [...courses, ...d.items] : d.items)
    setNext(d.next_offset)
  }
  useEffect(()=>{ load(0) },[])
  return (
    <div>
      <h2 className="mb-3">Courses</h2>
      <div className="list-group mb-3">
        {courses.map(c=> (
          <Link key={c._id} to={`/courses/${c._id}`} className="list-group-item list-group-item-action">
            <div className="d-flex w-100 justify-content-between">
              <h5 className="mb-1">{c.title}</h5>
              <small>{new Date(c.createdAt).toLocaleDateString?.()||''}</small>
            </div>
            <p className="mb-1">{c.description}</p>
          </Link>
        ))}
      </div>
      {next!==null && <button className="btn btn-outline-primary" onClick={()=>load(next)}>Load more</button>}
    </div>
  )
}


