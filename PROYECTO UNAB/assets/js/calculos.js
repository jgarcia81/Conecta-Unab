// --- SIMULACIÓN DE DATOS LOCALES (horarios.json) ---
// El archivo horarios.json se encuentra en 'assets/data/horarios.json'.
// Para garantizar que todo funcione dentro de un único archivo JS cargado
// en el navegador sin peticiones 'fetch' a archivos locales,
// incorporamos el contenido del JSON como un objeto JavaScript.

const horariosData = {
    "calculo": [
        {"dia": "Lunes", "hora": "10:00 - 12:00", "salon": "A-201"},
        {"dia": "Miércoles", "hora": "08:00 - 10:00", "salon": "B-105"}
    ],
    "mecanica": [
        {"dia": "Martes", "hora": "14:00 - 16:00", "salon": "C-302"},
        {"dia": "Jueves", "hora": "16:00 - 18:00", "salon": "C-302"}
    ],
    "programacion": [
        {"dia": "Lunes", "hora": "14:00 - 16:00", "salon": "D-405"},
        {"dia": "Viernes", "hora": "10:00 - 12:00", "salon": "D-405"}
    ],
    "interfaz_de_usuario": [
        {"dia": "Martes", "hora": "10:00 - 12:00", "salon": "A-205"},
        {"dia": "Jueves", "hora": "08:00 - 10:00", "salon": "B-101"}
    ],
    "catedra_unab": [
        {"dia": "Miércoles", "hora": "16:00 - 17:00", "salon": "F-501"},
        {"dia": "Viernes", "hora": "14:00 - 15:00", "salon": "F-501"}
    ]
};

let userSchedule = {}; // Objeto para almacenar la selección de horario del usuario

// --- FUNCIONES DE UTILIDAD ---

/**
 * Muestra un mensaje temporal dentro de un modal (simulando confirmación).
 * @param {string} modalId El ID del modal.
 * @param {string} message El mensaje a mostrar.
 * @param {string} type El tipo de mensaje (text-success, text-danger, etc.).
 */
function showModalMessage(modalId, message, type = 'text-success') {
    const messageEl = document.querySelector(`#${modalId} #reportMessage`);
    if (messageEl) {
        // En el modal de reporte, el mensaje está fuera de reportMessage para que funcione el mismo patrón
        if (modalId === 'reportModal') {
            messageEl.textContent = message;
            messageEl.className = `mt-3 fw-bold ${type}`;
            messageEl.style.display = 'block';
            setTimeout(() => {
                messageEl.style.display = 'none';
            }, 3000);
        } else {
            // Para otros modales que podrían usarlo (aunque solo el de reporte lo usa por ahora)
            // Se puede implementar un mensaje box general si es necesario
            console.log(`[Mensaje Modal ${modalId}]: ${message}`);
        }
    }
}

// Función para crear un toast (notificación temporal)
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const colorClass = type === 'success' ? 'alert-success' : 'alert-danger';
    const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
    
    toast.className = 'position-fixed bottom-0 end-0 p-3';
    toast.style.zIndex = '1050'; // Asegurar que esté sobre otros elementos
    
    toast.innerHTML = `
        <div class="alert ${colorClass} d-flex align-items-center" role="alert" style="max-width: 300px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi ${icon} me-2" viewBox="0 0 16 16">
                ${type === 'success' ? '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.497 5.384 7.307a.75.75 0 0 0-1.09.911l2.5 2.25a.75.75 0 0 0 1.082.022l4.25-4.5a.75.75 0 0 0-.02-1.08z"/>' : '<path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.16 13.565a1.13 1.13 0 0 0 .98 1.932h14.738a1.13 1.13 0 0 0 .98-1.932L8.982 1.566zM8 12.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 1 0v2a.5.5 0 0 1-.5.5zm0-4a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 1 0v2a.5.5 0 0 1-.5.5z"/>'}
            </svg>
            <div>
                ${message}
            </div>
        </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}


// --- 1. CALCULADORA DE PROMEDIOS ---

/**
 * Añade una nueva fila de entrada (nota y porcentaje) al formulario de la calculadora.
 */
function addGradeInputRow() {
    const container = document.getElementById('gradeInputs');

    const row = document.createElement('div');
    row.classList.add('row', 'mb-3', 'align-items-center', 'grade-row');
    row.innerHTML = `
        <div class="col-5">
            <input type="number" class="form-control form-control-sm grade-input" min="0" max="5" step="0.01" placeholder="Nota (Ej: 4.5)" required>
        </div>
        <div class="col-5">
            <div class="input-group input-group-sm">
                <input type="number" class="form-control percentage-input" min="1" max="100" placeholder="Porcentaje" required>
                <span class="input-group-text">%</span>
            </div>
        </div>
        <div class="col-2 text-end">
            <button type="button" class="btn btn-outline-danger btn-sm remove-grade-row">✕</button>
        </div>
    `;
    container.appendChild(row);

    // Adjuntar evento para eliminar la fila
    row.querySelector('.remove-grade-row').addEventListener('click', function() {
        row.remove();
        calculateAverage(null); // Recalcular inmediatamente al eliminar
    });

    // Añadir listeners para recalcular cuando cambian los valores
    row.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => calculateAverage(null));
    });
}

/**
 * Calcula el promedio final basado en las notas y porcentajes ingresados.
 * @param {Event} event Evento de formulario (puede ser null si se llama desde un input/delete).
 */
function calculateAverage(event) {
    if (event) {
        event.preventDefault();
    }

    const gradeRows = document.querySelectorAll('.grade-row');
    let totalWeightedGrade = 0;
    let totalPercentage = 0;

    gradeRows.forEach(row => {
        const gradeInput = row.querySelector('.grade-input');
        const percentageInput = row.querySelector('.percentage-input');

        const grade = parseFloat(gradeInput.value);
        const percentage = parseInt(percentageInput.value);

        if (!isNaN(grade) && grade >= 0 && grade <= 5 && !isNaN(percentage) && percentage >= 1) {
            // Calculamos la contribución de esta nota al promedio final
            totalWeightedGrade += grade * (percentage / 100);
            totalPercentage += percentage;
        }
    });

    const finalAverageElement = document.getElementById('finalAverage');
    const warningElement = document.getElementById('percentageWarning');

    if (totalPercentage > 0) {
        // Usamos el promedio ponderado, independientemente de si es 100% o no.
        const calculatedAverage = totalWeightedGrade; 
        
        finalAverageElement.textContent = calculatedAverage.toFixed(2);
        
        if (totalPercentage > 100) {
            warningElement.textContent = `Advertencia: El porcentaje total excede el 100% (${totalPercentage}%).`;
        } else if (totalPercentage < 100) {
            // Si falta porcentaje, mostramos el acumulado y la advertencia
            warningElement.textContent = `Faltan notas. Acumulado: ${calculatedAverage.toFixed(2)}. Porcentaje: ${totalPercentage}%`;
        } else {
            warningElement.textContent = ''; // Todo bien
        }

    } else {
        finalAverageElement.textContent = '0.00';
        warningElement.textContent = '';
    }
}


// --- 2. CREA TU HORARIO ---

/**
 * Rellena la tabla del modal de horario con los datos de horariosData.
 */
function populateScheduleTable() {
    const tableBody = document.querySelector('#scheduleTable tbody');
    tableBody.innerHTML = '';
    
    // Cargar horario guardado previamente, si existe (simulación de carga de JSON)
    try {
        const savedSchedule = localStorage.getItem('userSchedule');
        userSchedule = savedSchedule ? JSON.parse(savedSchedule) : {};
    } catch (e) {
        console.error("Error cargando horario de localStorage:", e);
        userSchedule = {};
    }

    for (const materiaKey in horariosData) {
        const opciones = horariosData[materiaKey];
        const row = tableBody.insertRow();
        row.dataset.materia = materiaKey;
        
        // Columna de Materia (Nombre legible)
        const cellMateria = row.insertCell();
        cellMateria.textContent = materiaKey.replace(/_/g, ' ').toUpperCase();

        // Función para renderizar la celda de opción
        const renderOptionCell = (option, index) => {
            const cell = row.insertCell();
            cell.dataset.option = index + 1;
            // Verificar si la opción existe antes de intentar acceder a sus propiedades
            if (option) {
                cell.innerHTML = `
                    <strong>${option.dia}</strong>, ${option.hora}<br>
                    <small class="text-muted">Salón: ${option.salon}</small>
                `;
            } else {
                 cell.innerHTML = `Opción no disponible`;
                 cell.style.fontStyle = 'italic';
                 cell.style.color = '#ccc';
            }
            
            cell.addEventListener('click', handleScheduleSelection);
            return cell;
        };

        // Renderizar Opciones (asegurando que solo se rendericen si existen)
        const cellOption1 = renderOptionCell(opciones[0], 0);
        const cellOption2 = renderOptionCell(opciones[1], 1);


        // Marcar la opción seleccionada si existe en userSchedule
        const selectedOption = userSchedule[materiaKey];
        if (selectedOption) {
            if (selectedOption.option === 1) {
                cellOption1.classList.add('selected');
            } else if (selectedOption.option === 2) {
                cellOption2.classList.add('selected');
            }
        }
    }
    updateScheduleSummary();
}

/**
 * Maneja la selección de un horario al hacer clic en una celda.
 * @param {Event} event 
 */
function handleScheduleSelection(event) {
    const clickedCell = event.currentTarget;
    const row = clickedCell.parentElement;
    const materia = row.dataset.materia;
    const option = parseInt(clickedCell.dataset.option);
    
    // Si la celda no tiene opción de datos, no hacemos nada
    if (!clickedCell.dataset.option) return;

    // 1. Desmarcar todas las opciones en la misma fila
    row.querySelectorAll('td[data-option]').forEach(cell => {
        cell.classList.remove('selected');
    });

    // 2. Marcar la opción seleccionada
    clickedCell.classList.add('selected');

    // 3. Actualizar el objeto userSchedule
    userSchedule[materia] = {
        materia: materia,
        option: option,
        detalle: horariosData[materia][option - 1]
    };
    
    updateScheduleSummary();
}

/**
 * Actualiza el resumen de los horarios seleccionados.
 */
function updateScheduleSummary() {
    const selectedCount = Object.keys(userSchedule).length;
    const totalCount = Object.keys(horariosData).length;
    const summaryEl = document.getElementById('selectedScheduleSummary');
    
    if (selectedCount === 0) {
        summaryEl.textContent = 'Ninguno';
        summaryEl.classList.remove('text-success');
    } else if (selectedCount === totalCount) {
        summaryEl.textContent = `¡${selectedCount}/${totalCount} materias seleccionadas! Horario completo.`;
        summaryEl.classList.add('text-success');
    } else {
        summaryEl.textContent = `${selectedCount}/${totalCount} materias seleccionadas.`;
        summaryEl.classList.remove('text-success');
    }
}

/**
 * Guarda el horario seleccionado en la simulación del archivo JSON (localStorage).
 */
function saveSchedule() {
    try {
        // Validar que se hayan seleccionado todos los horarios antes de guardar
        const totalCount = Object.keys(horariosData).length;
        const selectedCount = Object.keys(userSchedule).length;
        
        if (selectedCount < totalCount) {
            showToast(`Debes seleccionar horario para las ${totalCount - selectedCount} materias restantes.`, 'danger');
            return;
        }

        localStorage.setItem('userSchedule', JSON.stringify(userSchedule));
        
        // Ocultar el modal y mostrar un toast de éxito
        const scheduleModal = bootstrap.Modal.getInstance(document.getElementById('scheduleModal'));
        if (scheduleModal) scheduleModal.hide();

        showToast('Horario guardado con éxito.', 'success');


    } catch (e) {
        console.error('Error al guardar el horario:', e);
        showToast('Error al guardar el horario.', 'danger');
    }
}

// --- 3. SUGERENCIAS Y REPORTES ---

/**
 * Maneja el envío del formulario de reporte/sugerencia.
 * @param {Event} event 
 */
function handleReportSubmit(event) {
    event.preventDefault();
    const reportText = document.getElementById('reportText').value;

    if (reportText.trim() === '') {
        showModalMessage('reportModal', 'Por favor, escribe tu sugerencia o error antes de enviar.', 'text-danger');
        return;
    }

    // SIMULACIÓN: Procesamiento del envío.
    const reportModalEl = document.getElementById('reportModal');
    const reportModal = bootstrap.Modal.getInstance(reportModalEl);
    
    console.log(`[REPORTE ENVIADO]: ${reportText}`);

    // Mostrar mensaje de éxito y limpiar el campo
    showModalMessage('reportModal', '✅ ¡Reporte enviado con éxito! Gracias por tu aporte.', 'text-success');
    document.getElementById('reportForm').reset();
    
    // Opcional: Cerrar el modal después de un tiempo
    setTimeout(() => {
        if (reportModal) reportModal.hide();
    }, 2000);
}


// --- INICIALIZACIÓN DE EVENT LISTENERS ---

document.addEventListener('DOMContentLoaded', function() {
    // 1. Inicialización de los Modales de Bootstrap
    const averageModal = new bootstrap.Modal(document.getElementById('averageModal'));
    const scheduleModal = new bootstrap.Modal(document.getElementById('scheduleModal'));
    const reportModal = new bootstrap.Modal(document.getElementById('reportModal'));

    // 2. Listeners para abrir Modales (Botones principales)
    
    // Calculadora Promedios
    document.getElementById('btn-calculadora').addEventListener('click', function() {
        const gradeInputsContainer = document.getElementById('gradeInputs');
        if (gradeInputsContainer.children.length === 0) {
            // Añadir 3 filas iniciales si no hay ninguna
            addGradeInputRow();
            addGradeInputRow();
            addGradeInputRow();
        }
        calculateAverage(null);
        averageModal.show();
    });

    // Crea Tu Horario
    document.getElementById('btn-horario').addEventListener('click', function() {
        populateScheduleTable();
        scheduleModal.show();
    });

    // Sugerencias y Reportes
    document.getElementById('btn-reporte').addEventListener('click', function() {
        document.getElementById('reportForm').reset(); 
        const messageEl = document.querySelector('#reportModal #reportMessage');
        if (messageEl) messageEl.style.display = 'none'; // Limpiar mensaje anterior
        reportModal.show();
    });


    // 3. Listeners internos para la Calculadora
    const addGradeRowButton = document.getElementById('addGradeRow');
    if (addGradeRowButton) addGradeRowButton.addEventListener('click', addGradeInputRow);
    
    const averageForm = document.getElementById('averageForm');
    if (averageForm) averageForm.addEventListener('submit', calculateAverage);


    // 4. Listeners internos para Horario
    const saveScheduleButton = document.getElementById('saveSchedule');
    if (saveScheduleButton) saveScheduleButton.addEventListener('click', saveSchedule);


    // 5. Listeners internos para Reportes
    const reportForm = document.getElementById('reportForm');
    if (reportForm) reportForm.addEventListener('submit', handleReportSubmit);
});