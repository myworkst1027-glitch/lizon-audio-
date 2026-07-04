import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import LoadingScreen from './components/Common/LoadingScreen.jsx';

// Code-splitting: the Room view (YouTube player, chat, sync engine) is
// only fetched once someone actually enters a room.
const Landing = lazy(() => import('./pages/Landing.jsx'));
const Room = lazy(() => import('./pages/Room.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function App() {
  return (
    <>
      <div className="aurora-bg" aria-hidden="true" />
      <Suspense fallback={<LoadingScreen label="Loading LIZON..." fullscreen />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/room/:roomId" element={<Room />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
