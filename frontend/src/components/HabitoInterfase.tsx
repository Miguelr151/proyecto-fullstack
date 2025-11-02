'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CardComponent } from './CardComponent';

// --- Interfaces y Tipos ---
interface Habito {
  id: number;
  nombre: string;
  descripcion: string;
  meta_frecuencia: string;
}

type NewHabitoInput = Omit<Habito, 'id'>;

interface HabitoInterfaceProps {
  backendName: string;
}

// --- Componente Principal ---
const HabitoInterface: React.FC<HabitoInterfaceProps> = ({ backendName }) => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // 🎨 Paleta de colores moderna y coherente con la temática
  const theme = {
    bg: 'bg-[#E3F2FD]', // Azul claro suave
    btnPrimary: 'bg-[#1976D2] hover:bg-[#1565C0]', // Azul acción
    btnEdit: 'bg-[#FBC02D] hover:bg-[#F9A825]', // Amarillo para editar
    btnDelete: 'bg-[#E53935] hover:bg-[#D32F2F]', // Rojo cuidado
  };

  // --- Estados del Componente ---
  const [habitos, setHabitos] = useState<Habito[]>([]);
  const [newHabito, setNewHabito] = useState<NewHabitoInput>({
    nombre: '',
    descripcion: '',
    meta_frecuencia: '',
  });
  const [habitoToUpdate, setHabitoToUpdate] = useState<Habito | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [editFormError, setEditFormError] = useState<string | null>(null);

  // --- Efectos (Fetching de Datos) ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${apiUrl}/api/${backendName}/habitos`);
        setHabitos(response.data.reverse());
      } catch (error) {
        console.error('Error fetching data:', error);
        setHabitos([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [backendName, apiUrl]);

  // --- Funciones CRUD ---
  const createHabito = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newHabito.nombre || !newHabito.descripcion || !newHabito.meta_frecuencia) {
      setFormError('Por favor, completa todos los campos.');
      return;
    }
    setFormError(null);
    try {
      const response = await axios.post(`${apiUrl}/api/${backendName}/habitos`, newHabito);
      setHabitos([response.data, ...habitos]);
      setNewHabito({ nombre: '', descripcion: '', meta_frecuencia: '' });
    } catch (error) {
      console.error('Error creating hábito:', error);
      setFormError('Ocurrió un error al crear el hábito.');
    }
  };

  const handleUpdateHabito = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!habitoToUpdate) return;

    setEditFormError(null);
    try {
      await axios.put(`${apiUrl}/api/${backendName}/habitos/${habitoToUpdate.id}`, habitoToUpdate);
      setHabitos(habitos.map((h) => (h.id === habitoToUpdate.id ? habitoToUpdate : h)));
      setHabitoToUpdate(null);
    } catch (error) {
      console.error('Error updating hábito:', error);
      setEditFormError('Ocurrió un error al actualizar el hábito.');
    }
  };

  const deleteHabito = async (habitoId: number) => {
    try {
      await axios.delete(`${apiUrl}/api/${backendName}/habitos/${habitoId}`);
      setHabitos(habitos.filter((h) => h.id !== habitoId));
    } catch (error) {
      console.error('Error deleting hábito:', error);
    }
  };

  // --- Manejadores de Cambios ---
  const handleNewHabitoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewHabito({ ...newHabito, [e.target.name]: e.target.value });
    if (formError) setFormError(null);
  };

  const handleUpdateHabitoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (habitoToUpdate) {
      setHabitoToUpdate({ ...habitoToUpdate, [e.target.name]: e.target.value });
      if (editFormError) setEditFormError(null);
    }
  };

  // --- Renderizado del Componente ---
  return (
    <div className={`w-full max-w-2xl p-6 my-4 rounded-2xl shadow-lg border ${theme.bg}`}>
      {/* Cabecera con logo */}
      <div className="flex items-center gap-4 mb-6 border-b pb-3">
        <img
          src="/gologo.png"
          alt="Logo Hábitos"
          className="w-14 h-14 rounded-full shadow-md object-cover"
        />
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">GO Hábitos</h2>
      </div>

      {/* --- Formulario Crear / Editar --- */}
      {habitoToUpdate ? (
        <form
          onSubmit={handleUpdateHabito}
          className="mb-6 p-4 bg-white rounded-xl shadow-md border animate-fade-in"
        >
          <h3 className="font-bold mb-2 text-gray-700">
            ✏️ Editar Hábito (ID: {habitoToUpdate.id})
          </h3>

          {editFormError && (
            <div className="mb-2 p-2 text-sm text-red-700 bg-red-100 rounded-lg">{editFormError}</div>
          )}

          <input
            name="nombre"
            placeholder="Nuevo nombre"
            value={habitoToUpdate.nombre}
            onChange={handleUpdateHabitoChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <input
            name="descripcion"
            placeholder="Nueva descripción"
            value={habitoToUpdate.descripcion}
            onChange={handleUpdateHabitoChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <input
            name="meta_frecuencia"
            placeholder="Nueva frecuencia"
            value={habitoToUpdate.meta_frecuencia}
            onChange={handleUpdateHabitoChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <div className="flex gap-2">
            <button type="submit" className={`grow p-2 text-white rounded ${theme.btnPrimary}`}>
              Guardar Cambios
            </button>
            <button
              type="button"
              onClick={() => setHabitoToUpdate(null)}
              className="p-2 text-white bg-gray-400 rounded hover:bg-gray-500"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={createHabito} className="mb-6 p-4 bg-white rounded-xl shadow-md border">
          <h3 className="font-bold mb-2 text-gray-700">➕ Añadir Nuevo Hábito</h3>

          {formError && (
            <div className="mb-2 p-2 text-sm text-red-700 bg-red-100 rounded-lg">{formError}</div>
          )}

          <input
            name="nombre"
            placeholder="Nombre"
            value={newHabito.nombre}
            onChange={handleNewHabitoChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <input
            name="descripcion"
            placeholder="Descripción"
            value={newHabito.descripcion}
            onChange={handleNewHabitoChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <input
            name="meta_frecuencia"
            placeholder="Frecuencia (Ej: Diaria)"
            value={newHabito.meta_frecuencia}
            onChange={handleNewHabitoChange}
            className="mb-2 w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400 outline-none"
          />
          <button
            type="submit"
            className={`w-full p-2 text-white rounded shadow-md transition-all ${theme.btnPrimary}`}
          >
            Añadir Hábito
          </button>
        </form>
      )}

      {/* --- Lista de Hábitos --- */}
      <div className="space-y-3">
        {isLoading ? (
          <p className="text-center text-gray-500">Cargando...</p>
        ) : habitos.length > 0 ? (
          habitos.map((habito) => (
            <div
              key={habito.id}
              className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border hover:shadow-md transition-all animate-fade-in"
            >
              <CardComponent habito={habito} />
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => setHabitoToUpdate(habito)}
                  className={`text-white py-1 px-3 rounded ${theme.btnEdit}`}
                >
                  Editar
                </button>
                <button
                  onClick={() => deleteHabito(habito.id)}
                  className={`text-white py-1 px-3 rounded ${theme.btnDelete}`}
                >
                  Borrar
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">No se encontraron hábitos.</p>
        )}
      </div>
    </div>
  );
};

export default HabitoInterface;
