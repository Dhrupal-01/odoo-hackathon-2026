import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ApplicationLayout from './components/layout/ApplicationLayout';
import Home from './pages/Home';
import SystemStatus from './pages/SystemStatus';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ApplicationLayout />}>
          <Route index element={<Home />} />
          <Route path="status" element={<SystemStatus />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
