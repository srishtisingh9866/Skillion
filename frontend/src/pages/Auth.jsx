import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

export default function AuthPage(){
  const [mode,setMode]=useState('login')
  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const navigate = useNavigate()
  const googleDiv = useRef(null)

  useEffect(()=>{
    if(!GOOGLE_CLIENT_ID) return
    if(window){ window.handleGoogleCB = handleGoogle }
    if(!window.google) return
    try {
      window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogle })
      window.google.accounts.id.renderButton(googleDiv.current, {
        type: 'standard',
        theme: 'filled_blue',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        logo_alignment: 'left',
        width: 320
      })
    } catch {}
  },[])

  const handleGoogle = async (resp)=>{
    const r = await fetch(`${API}/auth/google`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ credential: resp.credential }) })
    const d = await r.json();
    if(d.token){ localStorage.setItem('token', d.token); navigate('/courses') }
  }

  const submit = async (e)=>{
    e.preventDefault()
    const url = mode==='login'? `${API}/auth/login` : `${API}/auth/register`
    const body = mode==='login'? { email, password } : { name, email, password }
    const r = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) })
    const d = await r.json();
    if(d.token){ localStorage.setItem('token', d.token); navigate('/courses') }
  }

  return (
    <div className="d-flex align-items-center justify-content-center" style={{minHeight:'100vh', background:'linear-gradient(135deg, #6f86d6 0%, #48c6ef 100%)'}}>
      <div className="p-4" style={{
        minWidth: 360,
        borderRadius: '16px',
        background: 'rgba(255, 255, 255, 0.18)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.25)'
      }}>
        <h3 className="text-center mb-3">{mode==='login'?'Welcome back':'Create your account'}</h3>
        <form onSubmit={submit} className="d-grid gap-2">
          {mode==='register' && <input className="form-control" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />}
          <input className="form-control" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="form-control" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="btn btn-primary" type="submit">{mode==='login'?'Login':'Sign up'}</button>
        </form>
        <div className="text-center my-2 text-muted">or</div>
        {GOOGLE_CLIENT_ID ? (
          <>
            <div className="d-flex justify-content-center" ref={googleDiv}></div>
            {/* HTML auto-render as fallback */}
            <div className="d-none">
              <div id="g_id_onload" data-client_id={GOOGLE_CLIENT_ID} data-callback="handleGoogleCB"></div>
              <div className="g_id_signin" data-type="standard" data-size="large" data-theme="filled_blue" data-text="signin_with" data-shape="pill" data-logo_alignment="left"></div>
            </div>
          </>
        ) : (
          <div className="alert alert-warning text-center">Google Sign-In is not configured. Set VITE_GOOGLE_CLIENT_ID in frontend/.env and restart.</div>
        )}
        <div className="text-center mt-3">
          <button className="btn btn-link" onClick={()=>setMode(mode==='login'?'register':'login')}>
            {mode==='login'? 'Need an account? Sign up' : 'Have an account? Login'}
          </button>
        </div>
      </div>
    </div>
  )
}


