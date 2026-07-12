import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function ApplicationLayout() {
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 ml-[220px] flex flex-col min-h-screen">
        <TopBar searchValue={searchValue} onSearchChange={setSearchValue} />
        <main className="flex-1 p-6 overflow-auto">
          <Outlet context={{ searchValue }} />
        </main>
      </div>
    </div>
  );
}
