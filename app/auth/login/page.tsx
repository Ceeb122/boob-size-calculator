'use client';

import { useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const signIn = async () => {
    const supabase = createBrowserSupabase();
    const { error } = await supabase.auth.signInWithOtp({ email });
    setMessage(error ? error.message : 'Magic link sent.');
  };

  return (
    <main style={{ maxWidth: 360, margin: '6rem auto', background: '#fff', padding: '1rem', borderRadius: 10 }}>
      <h1>Staff Login</h1>
      <p>Use Supabase email magic-link authentication.</p>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" />
      <button onClick={signIn} style={{ marginTop: '0.7rem', width: '100%' }}>Send Login Link</button>
      <p>{message}</p>
    </main>
  );
}
