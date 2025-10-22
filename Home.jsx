import React, {useContext} from 'react'
import { AuthContext } from '../App'
import Wizard from './Wizard'
import MentorDashboard from './MentorDashboard'
import MyPlans from './MyPlans'

export default function Home(){
  const {user, setUser} = useContext(AuthContext)
  return (
    <div style={{padding:20, fontFamily:'Inter, system-ui, Arial'}}>
      <header style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1>Startup Incubator Gambia</h1>
        <div>
          <span style={{marginRight:12}}>{user.name} ({user.role})</span>
          <button onClick={()=>{localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null)}}>Logout</button>
        </div>
      </header>
      <main style={{display:'grid', gridTemplateColumns:'1fr 320px', gap:16, marginTop:16}}>
        <div>
          <Wizard />
          <MyPlans />
        </div>
        <aside style={{background:'#fff', padding:12, borderRadius:8}}>
          {user.role === 'mentor' || user.role === 'admin' ? <MentorDashboard /> : <div>Mentor dashboard (mentors only)</div>}
        </aside>
      </main>
    </div>
  )
}
