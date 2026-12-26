import React from 'react';
import {Outlet} from 'react-router-dom';
import Protected from '../components/Protected';
import Profile from './Profile';import Recommendations from './Recommendations';import EmployerJobs from './Employer';import Workers from './Workers';import Intelligence from './Intelligence';
export function WorkerRecommendations(){return <Protected roles={['worker']}><Recommendations/></Protected>}
