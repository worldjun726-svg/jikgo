import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './fonts/pretendard.css';
import './base.css';
import './jikgoHome.css';

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
