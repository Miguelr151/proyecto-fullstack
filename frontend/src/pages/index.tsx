'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// ⬇ Importamos dinámicamente el componente cliente
const HabitoInterface = dynamic(() => import('../components/HabitoInterfase'), {
  ssr: false, // 🚫 Desactiva el renderizado en el servidor
});
const RegistroInterface = dynamic(() => import('../components/RegistroInterface'), { ssr: false });

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-10 bg-gray-100">
      <HabitoInterface backendName="go" />
      <RegistroInterface backendName="go" />
    </main>
  );
}
