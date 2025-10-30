import React from 'react';

interface Habito {
  id: number;
  nombre: string;
  descripcion: string;
  meta_frecuencia: string;
}

export const CardComponent = ({ habito }: { habito: Habito }) => (
  <div className="grow">
    <p className="text-sm text-gray-500">ID: {habito.id}</p>
    <p className="text-lg font-semibold text-gray-800">{habito.nombre}</p>
    <p className="text-md text-gray-600">{habito.descripcion}</p>
    <p className="text-sm text-gray-500 italic">
      Frecuencia: {habito.meta_frecuencia}
    </p>
  </div>
);
