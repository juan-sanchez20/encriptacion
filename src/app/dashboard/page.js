'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revealedData, setRevealedData] = useState({});
  const [errorReveal, setErrorReveal] = useState('');
  const [loadingReveal, setLoadingReveal] = useState({});
  const router = useRouter();

  useEffect(() => {
    fetchPersonas();
  }, []);

  const fetchPersonas = async () => {
    try {
      const response = await fetch('/api/personas');
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      setPersonas(data);
    } catch (error) {
      console.error('Error al obtener personas:', error);
      setErrorReveal('Error al cargar los datos. Verifique la conexión a la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  const revealData = async (id, tipo) => {
    setErrorReveal('');
    setLoadingReveal(prev => ({ ...prev, [`${id}-${tipo}`]: true }));
    
    try {
      const response = await fetch('/api/reveal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, tipo }),
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setRevealedData(prev => ({
          ...prev,
          [`${id}-${tipo}`]: data.valor
        }));
      } else {
        setErrorReveal(data.message || 'Error al revelar el dato');
      }
    } catch (error) {
      setErrorReveal('Error de conexión con el servidor');
      console.error('Error:', error);
    } finally {
      setLoadingReveal(prev => ({ ...prev, [`${id}-${tipo}`]: false }));
    }
  };

  const handleLogout = () => {
    router.push('/');
  };

  // Función para probar la conexión a la base de datos
  const testConnection = async () => {
    try {
      const response = await fetch('/api/debug');
      const data = await response.json();
      console.log('Debug info:', data);
      alert('Info de conexión en consola. Verifique la herramienta de desarrollador (F12).');
    } catch (error) {
      console.error('Error en test de conexión:', error);
      alert('Error al probar conexión. Ver consola para detalles.');
    }
  };

  if (loading) {
    return <div className="p-8 text-black">Cargando...</div>;
  }

  return (
    <div className="p-8 bg-white min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Lista de Personas</h1>
        <div className="flex space-x-2">
          <button
            onClick={testConnection}
            className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 font-medium"
          >
            Probar Conexión
          </button>
          <button
            onClick={handleLogout}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 font-medium"
          >
            Volver al Login
          </button>
        </div>
      </div>
      
      {errorReveal && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {errorReveal}
          <div className="mt-2 text-sm">
            Verifique que:
            <ul className="list-disc list-inside ml-4">
              <li>La base de datos esté ejecutándose</li>
              <li>Las variables de entorno estén configuradas correctamente</li>
              <li>Los datos estén encriptados con la misma clave</li>
            </ul>
          </div>
        </div>
      )}
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-800">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-3 border-b border-gray-800 text-black font-bold text-left">ID</th>
              <th className="px-4 py-3 border-b border-gray-800 text-black font-bold text-left">Número de Documento</th>
              <th className="px-4 py-3 border-b border-gray-800 text-black font-bold text-left">Nombre</th>
              <th className="px-4 py-3 border-b border-gray-800 text-black font-bold text-left">Correo</th>
              <th className="px-4 py-3 border-b border-gray-800 text-black font-bold text-left">Celular</th>
              <th className="px-4 py-3 border-b border-gray-800 text-black font-bold text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {personas.map((persona) => (
              <tr key={persona.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 border-b border-gray-300 text-black">{persona.id}</td>
                <td className="px-4 py-3 border-b border-gray-300 text-black">{persona.numero_documento}</td>
                <td className="px-4 py-3 border-b border-gray-300 text-black">{persona.nombre}</td>
                <td className="px-4 py-3 border-b border-gray-300 text-black">
                  {revealedData[`${persona.id}-correo`] || '•••••••••••'}
                </td>
                <td className="px-4 py-3 border-b border-gray-300 text-black">
                  {revealedData[`${persona.id}-celular`] || '•••••••••••'}
                </td>
                <td className="px-4 py-3 border-b border-gray-300 text-black">
                  <div className="flex flex-col space-y-2">
                    {!revealedData[`${persona.id}-correo`] && (
                      <button
                        onClick={() => revealData(persona.id, 'correo')}
                        disabled={loadingReveal[`${persona.id}-correo`]}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-sm font-medium disabled:bg-blue-300"
                      >
                        {loadingReveal[`${persona.id}-correo`] ? 'Cargando...' : 'Revelar Correo'}
                      </button>
                    )}
                    {!revealedData[`${persona.id}-celular`] && (
                      <button
                        onClick={() => revealData(persona.id, 'celular')}
                        disabled={loadingReveal[`${persona.id}-celular`]}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm font-medium disabled:bg-green-300"
                      >
                        {loadingReveal[`${persona.id}-celular`] ? 'Cargando...' : 'Revelar Celular'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}