import React, {useState, useContext} from 'react'
import { AuthContext } from '../App'

export default function Auth(){
  const {setUser} = useContext(AuthContext)
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({email:'', password:'', role:'entrepreneur', name:''})

  async function submit(e){
    e.preventDefault()
    const url = mode === 'login' ? 'http://localhost:8000/api/auth/login' : 'http://localhost:8000/api/auth/register'
    const res = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form)})
    const body = await res.json()
    if(res.ok){
      localStorage.setItem('token', body.token)
      localStorage.setItem('user', JSON.stringify(body.user))
      setUser(body.user)
    } else {
      alert(body.detail || JSON.stringify(body))
    }
  }

  return (
    <div style={{display:'flex', minHeight:'100vh'}}>
      <div style={{margin:'auto', width:420, background:'#fff', padding:24, borderRadius:8}}>
        <h2>{mode==='login'?'Login':'Register'}</h2>
        <form onSubmit={submit} style={{display:'grid', gap:8}}>
          <input placeholder='Email' value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
          <input type='password' placeholder='Password' value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
          {mode==='register' && <input placeholder='Full name' value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />}
          {mode==='register' && (
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              <option value='entrepreneur'>Entrepreneur</option>
              <option value='mentor'>Mentor</option>
              <option value='admin'>Admin</option>
            </select>
          )}
          <div style={{display:'flex', gap:8, justifyContent:'space-between'}}>
            <button type='submit'>{mode==='login'?'Login':'Register'}</button>
            <button type='button' onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create account':'Have an account?'}</button>
          </div>
        </form>
        <div style={{marginTop:12, fontSize:13, color:'#6b7280'}}>
          Tip: admin account pre-created: admin@incubator.gm / AdminPass123
        </div>
      </div>
    </div>
  )
}
