import React, {useState, useContext} from 'react'
import { AuthContext } from '../App'

export default function Wizard(){
  const {user} = useContext(AuthContext)
  const [form, setForm] = useState({business_name:'', sector:'', description:'', funding_needed:'', currency:'GMD'})
  async function submit(e){
    e.preventDefault()
    const token = localStorage.getItem('token')
    const res = await fetch('http://localhost:8000/api/generate_plan', {method:'POST', headers:{'Content-Type':'application/json', 'Authorization':'Bearer '+token}, body: JSON.stringify(form)})
    const body = await res.json()
    if(res.ok){
      alert('Plan generated. Check My Plans below.')
    } else {
      alert(body.detail || JSON.stringify(body))
    }
  }
  return (
    <section style={{background:'#fff', padding:12, borderRadius:8, marginBottom:12}}>
      <h2>New Plan Wizard</h2>
      <form onSubmit={submit} style={{display:'grid', gap:8}}>
        <input placeholder='Business name' value={form.business_name} onChange={e=>setForm({...form,business_name:e.target.value})} required/>
        <input placeholder='Sector' value={form.sector} onChange={e=>setForm({...form,sector:e.target.value})} required/>
        <textarea placeholder='Short description' value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
        <div style={{display:'flex', gap:8}}>
          <input placeholder='Funding needed' value={form.funding_needed} onChange={e=>setForm({...form,funding_needed:e.target.value})} />
          <select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}>
            <option>GMD</option><option>USD</option>
          </select>
        </div>
        <div style={{textAlign:'right'}}><button type='submit'>Generate Plan</button></div>
      </form>
    </section>
  )
}
