import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Common/Logo.jsx';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-5 text-center">
    <Logo size="sm" />
    <h1 className="font-display text-2xl font-bold">Room not found</h1>
    <p className="text-ink-muted max-w-sm">
      This link doesn't lead anywhere. The room may have ended or the code was mistyped.
    </p>
    <Link to="/" className="btn-primary">Back to LIZON</Link>
  </div>
);

export default NotFound;
