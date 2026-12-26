import React from 'react';
import {Navigate,Outlet} from 'react-router-dom';import {useAuth} from '../context/AuthContext';
export default function Protected({roles,children}){const {user,loading}=useAuth();if(loading)return <div className="loading-screen">Loading RuralLink…</div>;if(!user)return <Navigate to="/login" replace/>;if(roles&&!roles.includes(user.role))return <Navigate to="/app" replace/>;return children||<Outlet/>;}
