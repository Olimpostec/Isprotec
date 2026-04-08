// Importación del cliente de Supabase para la conexión con la base de datos
import { supabase } from './supabaseClient.js';

// 🔑 Configuración de la API Key para el servicio de Google Gemini
const API_KEY_GEMINI = "AIzaSyCyX5NSJVbXB-lr1cZnmsBj2WAY8r88pQ0";

// Variables de estado global para controlar los datos y el flujo de la aplicación
let totalPersonas = 0;
let cargandoIA = false;
let modoHistorialActivo = ""; // Almacena si estamos viendo historial "detallado" o por "dias"

// Referencias a elementos del DOM (HTML) para mostrar datos de conteo y reportes
const contadorEl = document.getElementById('contador');
const btnIA = document.getElementById('btn-ia');
const cuadroReporte = document.getElementById('cuadro-reporte');
const textoReporte = document.getElementById('texto-reporte');

// Referencias a etiquetas de información secundaria
const infoPersonasEl = document.getElementById('info-personas');
const infoHoraEl = document.getElementById('info-hora');

// Referencias a elementos relacionados con la sección de historial
const btnHistDetallado = document.getElementById('btn-hist-detallado');
const btnHistDias = document.getElementById('btn-hist-dias');
const cajaHistorial = document.getElementById('caja-historial');
const tituloHistorial = document.getElementById('titulo-historial');
const listaHistorial = document.getElementById('lista-historial');

// Función principal que arranca el sistema: carga el último dato y activa el tiempo real
async function inicializarSapo() {
    try {
        // Consulta inicial: Trae el último registro insertado en la tabla 'conteo'
        const { data, error } = await supabase
            .from('conteo')
            .select('*')
            .order('id', { ascending: false })
            .limit(1);

        if (error) {
            console.error("Error de Supabase:", error.message);
        } else if (data && data.length > 0) {
            // Si hay datos, actualiza la pantalla con el registro más reciente
            procesarDatos(data[0]);
        }

        // Configuración de suscripción en TIEMPO REAL
        // Cada vez que se inserte (INSERT) una nueva fila en Supabase, se ejecuta esta lógica
        supabase
            .channel('cambios-conteo')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conteo' }, (payload) => {
                procesarDatos(payload.new); // Actualiza los números grandes en pantalla
                
                // Si el usuario tiene el historial abierto, lo refresca automáticamente
                if (cajaHistorial.style.display === 'block') {
                    if (modoHistorialActivo === 'detallado') cargarHistorialDetallado();
                    if (modoHistorialActivo === 'dias') cargarHistorialDias();
                }
            })
            .subscribe();

    } catch (err) {
        console.error("Error inesperado:", err);
    }
}

// Función para actualizar la interfaz visual con los datos de una fila específica
function procesarDatos(fila) {
    totalPersonas = fila.cantidad;
    
    // Formatea la fecha y hora para que sea legible (formato Chile)
    const fechaObj = new Date(fila.cuando);
    const horaFormateada = fechaObj.toLocaleTimeString('es-CL', { hour: '2-digit', minute:'2-digit', second:'2-digit' });

    // Actualiza los elementos de texto en el HTML
    contadorEl.textContent = totalPersonas; 
    infoPersonasEl.textContent = `Total absoluto: ${totalPersonas} personas`;
    infoHoraEl.textContent = `Última detección: ${horaFormateada}`;
}

// --- HISTORIAL 1: DETALLADO ---
// Obtiene los últimos 15 registros individuales de la base de datos
async function cargarHistorialDetallado() {
    modoHistorialActivo = 'detallado';
    tituloHistorial.textContent = "Historial Detallado (Últimos 15)";
    cajaHistorial.style.display = 'block';
    listaHistorial.innerHTML = "<li>Cargando registros...</li>";

    const { data, error } = await supabase.from('conteo').select('*').order('id', { ascending: false }).limit(15);

    if (error) { listaHistorial.innerHTML = "<li style='color: red;'>Error al cargar.</li>"; return; }

    listaHistorial.innerHTML = "";
    // Crea un elemento de lista (li) por cada registro encontrado
    data.forEach(registro => {
        const fechaObj = new Date(registro.cuando);
        const li = document.createElement('li');
        li.style.borderBottom = "1px solid #333";
        li.style.padding = "8px 0";
        li.innerHTML = `<strong style="color: #4ee44e;">[${fechaObj.toLocaleDateString('es-CL')} ${fechaObj.toLocaleTimeString('es-CL')}]</strong> Persona N° ${registro.cantidad} detectada.`;
        listaHistorial.appendChild(li);
    });
}

// --- HISTORIAL 2: POR DÍAS ---
// Agrupa los registros para mostrar cuántas personas entraron en total por cada día
async function cargarHistorialDias() {
    modoHistorialActivo = 'dias';
    tituloHistorial.textContent = "Resumen de Flujo Diario";
    cajaHistorial.style.display = 'block';
    listaHistorial.innerHTML = "<li>Calculando datos por día...</li>";

    // Trae una muestra grande (1000 registros) para hacer el cálculo
    const { data, error } = await supabase.from('conteo').select('cuando').order('id', { ascending: false }).limit(1000);

    if (error) { listaHistorial.innerHTML = "<li style='color: red;'>Error al cargar.</li>"; return; }

    // Algoritmo para contar cuántas veces aparece cada fecha
    const conteoDiario = {};
    data.forEach(registro => {
        const fechaTxt = new Date(registro.cuando).toLocaleDateString('es-CL');
        conteoDiario[fechaTxt] = (conteoDiario[fechaTxt] || 0) + 1;
    });

    listaHistorial.innerHTML = "";
    // Genera la lista visual del resumen diario
    for (const [dia, totalDelDia] of Object.entries(conteoDiario)) {
        const li = document.createElement('li');
        li.style.borderBottom = "1px solid #333";
        li.style.padding = "10px 0";
        li.innerHTML = `📅 <strong style="color: #fff;">${dia}</strong> - Entraron: <span style="color: #4ee44e; font-weight:bold; font-size: 15px;">${totalDelDia} personas</span>`;
        listaHistorial.appendChild(li);
    }
}

// Controladores de eventos para los botones de historial (Lógica para abrir/cerrar)
btnHistDetallado.addEventListener('click', () => {
    if (cajaHistorial.style.display === 'block' && modoHistorialActivo === 'detallado') {
        cajaHistorial.style.display = 'none'; // Si ya está abierto y es el mismo modo, se cierra
    } else {
        cargarHistorialDetallado();
    }
});

btnHistDias.addEventListener('click', () => {
    if (cajaHistorial.style.display === 'block' && modoHistorialActivo === 'dias') {
        cajaHistorial.style.display = 'none'; // Si ya está abierto y es el mismo modo, se cierra
    } else {
        cargarHistorialDias();
    }
});

// Lógica para consultar a la Inteligencia Artificial (Google Gemini)
async function consultarIA() {
    if (cargandoIA) return; // Evita múltiples clics mientras carga
    cargandoIA = true;
    btnIA.textContent = "🧠 PENSANDO...";
    btnIA.disabled = true;
    cuadroReporte.classList.remove('reporte-oculto'); // Muestra el cuadro de reporte
    textoReporte.textContent = "Analizando flujo total en área restringida...";

    // Endpoint de la API de Google Gemini
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY_GEMINI}`;
    
    // Cuerpo del mensaje (Prompt) que se envía a la IA
    const datosEnvio = { 
        contents: [{ 
            parts: [{ 
                text: `Actúa como experto en seguridad industrial en Antofagasta. El sistema S.A.P.O. registra un total histórico absoluto de ${totalPersonas} personas que han cruzado la puerta restringida hasta ahora. Dame una recomendación técnica muy breve enfocada en el desgaste de seguridad por alto tráfico.` 
            }] 
        }] 
    };

    try {
        // Petición HTTP POST al servicio de IA
        const respuesta = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datosEnvio) });
        const resultado = await respuesta.json();
        
        // Si la respuesta es exitosa, muestra el texto generado por la IA
        if (respuesta.ok && resultado.candidates) textoReporte.textContent = resultado.candidates[0].content.parts[0].text;
        else textoReporte.textContent = "Error al conectar con la IA.";
    } catch (error) { 
        textoReporte.textContent = "Error de red. Revisa tu conexión."; 
    } finally { 
        // Restablece el estado del botón al terminar
        cargandoIA = false; 
        btnIA.textContent = "GENERAR REPORTE IA 🚀"; 
        btnIA.disabled = false; 
    }
}

// Asignación del evento click al botón de IA
btnIA.addEventListener('click', consultarIA);

// Ejecución inicial para arrancar todo el proceso
inicializarSapo();