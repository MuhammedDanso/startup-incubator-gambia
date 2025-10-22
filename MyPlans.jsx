import React, {useEffect, useState} from 'react'

export default function MyPlans(){
  const [plans, setPlans] = useState([])
  useEffect(()=>{
    async function load(){
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:8000/api/my_plans', {headers:{'Authorization':'Bearer '+token}})
      const body = await res.json()
      setPlans(body)
    }
    load()
  },[])
  return (
    <section style={{background:'#fff', padding:12, borderRadius:8}}>
      <h3>My Plans</h3>
      {plans.length===0 ? <div>No plans yet</div> : plans.map(p=> (
        <div key={p.id} style={{padding:8, borderBottom:'1px solid #eee'}}>
          <strong>{p.title}</strong>
          <div style={{fontSize:13, color:'#6b7280'}}>Sector: {p.sector}</div>
        </div>
      ))}
    </section>
  )
}
