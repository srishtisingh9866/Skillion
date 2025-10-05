import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function Learn({ token }){
  const { lessonId } = useParams();
  const [lesson,setLesson]=useState(null)
  useEffect(()=>{ (async()=>{
    const r=await fetch(`${API}/lessons/${lessonId}`); const d=await r.json(); setLesson(d.lesson)
  })() },[lessonId])

  const complete = async ()=>{
    await fetch(`${API}/enrollments/complete`, { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}`, 'Idempotency-Key': cryptoRandom() }, body: JSON.stringify({ lessonId }) })
  }

  if(!lesson) return <div>Loading...</div>
  return (
    <div>
      <h2>{lesson.title}</h2>
      <p>{lesson.content}</p>
      <details>
        <summary>Transcript</summary>
        <pre style={{whiteSpace:'pre-wrap'}}>{lesson.transcript}</pre>
      </details>
      {token && <button onClick={complete}>Mark Complete</button>}
    </div>
  )
}

function cryptoRandom(){
  return Math.random().toString(36).slice(2)+Date.now()
}


