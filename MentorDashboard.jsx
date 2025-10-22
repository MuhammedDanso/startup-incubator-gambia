import React, {useEffect, useState} from 'react'

export default function MentorDashboard(){
  const [plans, setPlans] = useState([])
  const [selected, setSelected] = useState(null)
  useEffect(()=>{
    async function load(){
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:8000/api/plans', {headers:{'Authorization':'Bearer '+token}})
      const body = await res.json()
      setPlans(body)
    }
    load()
  },[])
  async function saveReview(planId){
    const token = localStorage.getItem('token')
    const payload = {notes: document.getElementById('notes').value || '', rating: document.getElementById('rating').value || 0}
    const res = await fetch('http://localhost:8000/api/review/'+planId, {method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify(payload)})
    if(res.ok) alert('Review saved')
    else alert('Save failed')
  }
  return (
    <div>
      <h3>Mentor Dashboard</h3>
      <div style={{maxHeight:300, overflowY:'auto'}}>
        {plans.map(p=> (
          <div key={p.id} style={{padding:8, borderBottom:'1px solid #eee', cursor:'pointer'}} onClick={()=>setSelected(p)}>
            <strong>{p.title}</strong><div style={{fontSize:12}}>{p.sector} — {p.owner}</div>
          </div>
        ))}
      </div>
      {selected && (
        <div style={{marginTop:8}}>
          <h4>{selected.title}</h4>
          <pre style={{whiteSpace:'pre-wrap', maxHeight:200, overflowY:'auto'}}>{selected.content}</pre>
          <textarea id='notes' placeholder='Your notes' style={{width:'100%', minHeight:80}}></textarea>
          <div style={{display:'flex', gap:8, marginTop:8}}>
            <input id='rating' placeholder='Rating 1-5' />
            <button onClick={()=>saveReview(selected.id)}>Save Review</button>
          </div>
        </div>
      )}
    </div>
  )
}
