import React from 'react';
import {createContext,useContext,useEffect,useState} from 'react';
import api from '../services/api';
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('rl_user'))}catch{return null}});
 const [loading,setLoading]=useState(true);
 useEffect(()=>{const token=localStorage.getItem('rl_token');if(token)api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>{localStorage.removeItem('rl_token');localStorage.removeItem('rl_user');setUser(null)}).finally(()=>setLoading(false));else setLoading(false)},[]);
 const login=async credentials=>{const {data}=await api.post('/auth/login',credentials);localStorage.setItem('rl_token',data.token);localStorage.setItem('rl_user',JSON.stringify(data.user));setUser(data.user)};
 const register=async values=>{const {data}=await api.post('/auth/register',values);localStorage.setItem('rl_token',data.token);localStorage.setItem('rl_user',JSON.stringify(data.user));setUser(data.user)};
 const logout=()=>{localStorage.removeItem('rl_token');localStorage.removeItem('rl_user');setUser(null)};
 return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
