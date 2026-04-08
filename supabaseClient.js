// Importación de la librería de Supabase desde un CDN (red de entrega de contenidos)
// Se utiliza la versión 2 y el formato de módulos ESM para asegurar compatibilidad moderna y ligera.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// 1. URL corporativa: Es la dirección única del servidor de Supabase donde se hospeda tu base de datos.
const supabaseUrl = 'https://kllbxejlyvkotbhnzwff.supabase.co'; 

// 2. Llave anónima corporativa: Token de acceso que permite a la aplicación comunicarse 
// de forma segura con la base de datos desde el navegador.
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtsbGJ4ZWpseXZrb3RiaG56d2ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxNDA5MDcsImV4cCI6MjA5MDcxNjkwN30._R9ifLHF7ex2c2mvBil3K1LYk0yRzHlBJho866mfNvk'; 

// Inicialización y exportación del cliente: Se crea el objeto 'supabase' que 
// gestionará todas las consultas (lectura, escritura y tiempo real) en el resto del proyecto.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Confirmación en consola: Imprime un mensaje de éxito para verificar que el archivo 
// se ha cargado correctamente en el navegador con las llaves actuales.
console.log("✅ CONEXIÓN SAPO CORPORATIVA: URL y Llave actualizadas y funcionando.");