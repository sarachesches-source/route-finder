'use client';
// Vercel's own switch: while localStorage has va-disable, this browser sends no analytics.
import { useEffect, useState } from 'react';

export default function NotMe() {
  const [counted, setCounted] = useState(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).has('undo')) localStorage.removeItem('va-disable');
    else localStorage.setItem('va-disable', 'true');
    setCounted(localStorage.getItem('va-disable') !== 'true');
  }, []);
  return (
    <main style={{ maxWidth: 420, margin: '20vh auto', padding: '0 20px', fontFamily: 'var(--font)', textAlign: 'center' }}>
      <h1 style={{ fontSize: 22, margin: '0 0 12px' }}>
        {counted == null ? '…' : counted ? 'This device is counted again.' : 'Your visits on this device won’t be counted.'}
      </h1>
      <p><a href="/" style={{ color: 'var(--primary)' }}>Back to Hillgorithm</a></p>
    </main>
  );
}
