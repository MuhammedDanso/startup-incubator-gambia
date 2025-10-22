import React, {useState, useEffect, createContext} from 'react'
import Auth from './pages/Auth'
import Home from './pages/Home'

export const AuthContext = createContext(null)

export default function App(){
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')||'null'))

  return (
    <AuthContext.Provider value={{user, setUser}}>
      {user ? <Home /> : <Auth />}
    </AuthContext.Provider>
  )
}
