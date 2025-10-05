import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import React, { useEffect, useState } from 'react'
import Courses from './pages/Courses.jsx'
import CourseDetail from './pages/CourseDetail.jsx'
import Learn from './pages/Learn.jsx'
import Progress from './pages/Progress.jsx'
import CreatorApply from './pages/CreatorApply.jsx'
import CreatorDashboard from './pages/CreatorDashboard.jsx'
import AdminReview from './pages/AdminReview.jsx'
import AuthPage from './pages/Auth.jsx'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token')||'')
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(()=>{ if(token){ fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(d=>setUser(d.user)).catch(()=>{}) } },[token])

  const logout = ()=>{ localStorage.removeItem('token'); setToken(''); setUser(null); navigate('/') }

  return (
    <div className="container py-3">
      <nav className="navbar navbar-expand-lg navbar-light bg-light rounded mb-3 px-3">
        <Link className="navbar-brand" to="/courses">Skillion LMS</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarsExampleDefault">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarsExampleDefault">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><Link className="nav-link" to="/courses">Courses</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/progress">My Progress</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/creator/apply">Creator Apply</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/creator/dashboard">Creator Dashboard</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/admin/review/courses">Admin Review</Link></li>
          </ul>
          <div className="d-flex gap-2">
            {!token && <Link className="btn btn-outline-primary btn-sm" to="/auth">Login</Link>}
            {token && <button className="btn btn-outline-danger btn-sm" onClick={logout}>Logout</button>}
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/courses" />} />
        <Route path="/courses" element={<Courses token={token} />} />
        <Route path="/courses/:id" element={<CourseDetail token={token} />} />
        <Route path="/learn/:lessonId" element={<Learn token={token} />} />
        <Route path="/progress" element={<Progress token={token} />} />
        <Route path="/creator/apply" element={<CreatorApply token={token} />} />
        <Route path="/creator/dashboard" element={<CreatorDashboard token={token} />} />
        <Route path="/admin/review/courses" element={<AdminReview token={token} />} />
        <Route path="/auth" element={<AuthPage />} />
      </Routes>
    </div>
  )
}
 

