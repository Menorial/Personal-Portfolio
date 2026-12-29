import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from './App';
import './index.css';
import './portfolio.css';

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';
const router = createBrowserRouter(routes, { basename });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
