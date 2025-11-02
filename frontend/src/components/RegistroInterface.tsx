'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';

// --- Interfaces y Tipos ---
interface Registro {
  id: number;
  fecha: string;
  completado: boolean;
  notas?: string;
  habito_id: number;
}

type NewRegistroInput = Omit<Registro, 'id'>;

interface RegistroInterfaceProps {
  backendName: string;
}

// --- Componente Principal ---
const RegistroInterface: React.FC<RegistroInterfaceProps> = ({ backendName }) => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // 🎨 Paleta de colores coherente con Habitos
  const theme = {
    bg: 'bg-[#E8F5E9]', // Verde claro suave
    btnPrimary: 'bg-[#43A047] hover:bg-[#388E3C]', // Verde motivación
    btnEdit: 'bg-[#FBC02D] hover:bg-[#F9A825]', // Amarillo
    btnDelete: 'bg-[#E53935] hover:bg-[#D32F2F]', // Rojo cuidado
  };

  // --- Estados ---
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [newRegistro, setNewRegistro] = useState<NewRegistroInput>({
    fecha: '',
    completado: false,
    notas: '',
    habito_id: 0,
  });
  const [registroToUpdate, setRegistroToUpdate] = useState<Registro | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  // --- Efecto: Obtener registros ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${apiUrl}/api/${backendName}/registros`);
        setRegistros(response.data.reverse());
      } catch (error) {
        console.error('Error fetching data:', error);
        setRegistros([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [backendName, apiUrl]);

// --- Crear registro ---
const createRegistro = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  // --- Validación ---
  if (!newRegistro.fecha || !newRegistro.habito_id) {
    setFormError('Debes ingresar la fecha y el ID del hábito.');
    return;
  }

  setFormError(null);

  try {
    // --- Datos listos para enviar ---
    const payload = {
      fecha: newRegistro.fecha,
      completado: Boolean(newRegistro.completado),
      notas: newRegistro.notas || '',
      habito_id: Number(newRegistro.habito_id),
    };

    const response = await axios.post(
      `${apiUrl}/api/${backendName}/registros`,
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );

    // --- Actualiza el estado local ---
    if (response.data) {
      setRegistros([response.data, ...registros]);
      setNewRegistro({
        fecha: '',
        completado: false,
        notas: '',
        habito_id: 0,
      });
    }
  } catch (error) {
    console.error('❌ Error creando registro:', error);
    setFormError('Ocurrió un error al crear el registro.');
  }
};



  // --- Actualizar registro ---
  const handleUpdateRegistro = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!registroToUpdate) return;

    try {
      await axios.put(`${apiUrl}/api/${backendName}/registros/${registroToUpdate.id}`, registroToUpdate);
      setRegistros(registros.map(r => (r.id === registroToUpdate.id ? registroToUpdate : r)));
      setRegistroToUpdate(null);
    } catch (error) {
      console.error('Error updating registro:', error);
    }
  };

  // --- Eliminar registro ---
  const deleteRegistro = async (registroId: number) => {
    try {
      await axios.delete(`${apiUrl}/api/${backendName}/registros/${registroId}`);
      setRegistros(registros.filter(r => r.id !== registroId));
    } catch (error) {
      console.error('Error deleting registro:', error);
    }
  };

  // --- Manejadores de formulario ---
  const handleNewRegistroChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setNewRegistro({
      ...newRegistro,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleUpdateRegistroChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    if (registroToUpdate) {
      setRegistroToUpdate({
        ...registroToUpdate,
        [name]: type === 'checkbox' ? checked : value,
      });
    }
  };

  // --- Renderizado ---
  return (
    <div className={`w-full max-w-2xl p-6 my-4 rounded-2xl shadow-lg border ${theme.bg}`}>
      {/* Cabecera con logo */}
      <div className="flex items-center gap-4 mb-6 border-b pb-3">
        <img
          src="/gologo.png"
          alt="Logo Registros"
          className="w-14 h-14 rounded-full shadow-md object-cover"
        />
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">GO Registros</h2>
      </div>

      {/* --- Formulario Crear / Editar --- */}
      {registroToUpdate ? (
        <form onSubmit={handleUpdateRegistro} className="mb-6 p-4 bg-white rounded-xl shadow-md border">
          <h3 className="font-bold mb-2 text-gray-700">✏️ Editar Registro (ID: {registroToUpdate.id})</h3>

          <input
            name="fecha"
            type="date"
            value={registroToUpdate.fecha}
            onChange={handleUpdateRegistroChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-400 outline-none"
          />
          <label className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              name="completado"
              checked={registroToUpdate.completado}
              onChange={handleUpdateRegistroChange}
            />
            Completado
          </label>
          <textarea
            name="notas"
            placeholder="Notas"
            value={registroToUpdate.notas || ''}
            onChange={handleUpdateRegistroChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-400 outline-none"
          />
          <input
            name="habito_id"
            placeholder="ID del Hábito"
            value={registroToUpdate.habito_id}
            onChange={handleUpdateRegistroChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-400 outline-none"
          />
          <div className="flex gap-2">
            <button type="submit" className={`grow p-2 text-white rounded ${theme.btnPrimary}`}>
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setRegistroToUpdate(null)}
              className="p-2 text-white bg-gray-400 rounded hover:bg-gray-500"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={createRegistro} className="mb-6 p-4 bg-white rounded-xl shadow-md border">
          <h3 className="font-bold mb-2 text-gray-700">➕ Añadir Nuevo Registro</h3>
          {formError && <div className="mb-2 p-2 text-sm text-red-700 bg-red-100 rounded-lg">{formError}</div>}
          <input
            type="date"
            name="fecha"
            value={newRegistro.fecha}
            onChange={handleNewRegistroChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-400 outline-none"
          />
          <label className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              name="completado"
              checked={newRegistro.completado}
              onChange={handleNewRegistroChange}
            />
            Completado
          </label>
          <textarea
            name="notas"
            placeholder="Notas"
            value={newRegistro.notas}
            onChange={handleNewRegistroChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-400 outline-none"
          />
          <input
            name="habito_id"
            placeholder="ID del Hábito"
            value={newRegistro.habito_id || ''}
            onChange={handleNewRegistroChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-400 outline-none"
          />
          <button type="submit" className={`w-full p-2 text-white rounded shadow-md ${theme.btnPrimary}`}>
            Añadir Registro
          </button>
        </form>
      )}

      {/* --- Lista de Registros --- */}
      <div className="space-y-3">
        {isLoading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : registros.length > 0 ? (
          registros.map((registro) => (
            <div
              key={registro.id}
              className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border hover:shadow-md transition-all"
            >
              <div>
                <p className="text-sm text-gray-500">ID: {registro.id}</p>
                <p className="text-lg font-semibold text-gray-800">
                  {registro.completado ? '✅ Completado' : '❌ Pendiente'}
                </p>
                <p className="text-gray-600">{registro.notas}</p>
                <p className="text-sm text-gray-500">Hábito ID: {registro.habito_id}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <button onClick={() => setRegistroToUpdate(registro)} className={`text-white py-1 px-3 rounded ${theme.btnEdit}`}>
                  Editar
                </button>
                <button onClick={() => deleteRegistro(registro.id)} className={`text-white py-1 px-3 rounded ${theme.btnDelete}`}>
                  Borrar
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">No hay registros aún.</p>
        )}
      </div>
    </div>
  );
};

export default RegistroInterface;
