// ===== ESTADO DE LA APLICACIÓN =====
const appState = {
    allTickets: [],           // Todos los tickets originales con datos completos
    activeParticipants: [],   // Participantes activos (objetos con ticket y nombre)
    winners: [],              // Lista de ganadores
    currentPrize: 1,          // Número del premio actual
    isSpinning: false,        // Estado del giro
    allowDuplicates: false    // Permitir duplicados
};

// ===== ELEMENTOS DEL DOM =====
const elements = {
    fileInput: document.getElementById('fileInput'),
    oneDriveUrl: document.getElementById('oneDriveUrl'),
    loadUrlBtn: document.getElementById('loadUrlBtn'),
    loadStatus: document.getElementById('loadStatus'),
    ticketCount: document.getElementById('ticketCount'),
    allowDuplicates: document.getElementById('allowDuplicates'),
    participantsList: document.getElementById('participantsList'),
    girarBtn: document.getElementById('girarBtn'),
    currentNumber: document.getElementById('currentNumber'),
    sorteoMessage: document.getElementById('sorteoMessage'),
    sorteoProcess: document.getElementById('sorteoProcess'),
    processList: document.getElementById('processList'),
    winnersPanel: document.getElementById('winnersPanel'),
    resetBtn: document.getElementById('resetBtn'),
    confirmResetBtn: document.getElementById('confirmResetBtn'),
    exportBtn: document.getElementById('exportBtn'),
    saveStateBtn: document.getElementById('saveStateBtn'),
    ruletaDisplay: document.getElementById('ruletaDisplay')
};

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    loadStateFromLocalStorage();
});

// ===== EVENT LISTENERS =====
function initEventListeners() {
    elements.fileInput.addEventListener('change', handleFileUpload);
    elements.loadUrlBtn.addEventListener('click', handleUrlLoad);
    elements.allowDuplicates.addEventListener('change', handleDuplicatesToggle);
    elements.girarBtn.addEventListener('click', startSorteo);
    elements.resetBtn.addEventListener('click', () => {
        const modal = new bootstrap.Modal(document.getElementById('resetModal'));
        modal.show();
    });
    elements.confirmResetBtn.addEventListener('click', resetApp);
    elements.exportBtn.addEventListener('click', exportWinners);
    elements.saveStateBtn.addEventListener('click', saveStateToLocalStorage);
}

// ===== CARGA DE EXCEL - ARCHIVO LOCAL =====
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    showStatus('Cargando archivo...', 'info');
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = new Uint8Array(event.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            processExcelData(workbook);
        } catch (error) {
            showStatus('Error al leer el archivo: ' + error.message, 'danger');
        }
    };
    reader.readAsArrayBuffer(file);
}

// ===== CARGA DE EXCEL - URL ONEDRIVE =====
async function handleUrlLoad() {
    const url = elements.oneDriveUrl.value.trim();
    if (!url) {
        showStatus('Por favor ingresa una URL válida', 'warning');
        return;
    }

    showStatus('Cargando desde URL...', 'info');

    try {
        const downloadUrl = convertToDirectDownload(url);
        
        const response = await fetch(downloadUrl);
        if (!response.ok) throw new Error('No se pudo descargar el archivo');
        
        const arrayBuffer = await response.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        processExcelData(workbook);
    } catch (error) {
        showStatus('Error al cargar desde URL: ' + error.message + '. Verifica que sea un enlace de descarga directa.', 'danger');
    }
}

// ===== CONVERTIR URL DE ONEDRIVE A DESCARGA DIRECTA =====
function convertToDirectDownload(url) {
    if (url.includes('download=1')) return url;
    
    if (url.includes('onedrive.live.com') || url.includes('1drv.ms')) {
        return url + (url.includes('?') ? '&' : '?') + 'download=1';
    }
    
    return url;
}

// ===== PROCESAR DATOS DEL EXCEL =====
function processExcelData(workbook) {
    try {
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

        if (jsonData.length === 0) {
            showStatus('El archivo está vacío', 'warning');
            return;
        }

        // Buscar columnas
        const ticketColumn = findTicketColumn(Object.keys(jsonData[0]));
        const nameColumn = findNameColumn(Object.keys(jsonData[0]));
        
        if (!ticketColumn) {
            showStatus('No se encontró la columna de tickets. Verifica que exista una columna llamada "N° TICKET", "TICKET" o similar.', 'danger');
            return;
        }

        // Extraer tickets con nombres
        let tickets = jsonData
            .map(row => ({
                ticket: String(row[ticketColumn]).trim(),
                name: nameColumn ? String(row[nameColumn]).trim() : 'Sin nombre'
            }))
            .filter(item => item.ticket && item.ticket !== '');

        // Remover duplicados si está desactivado
        if (!appState.allowDuplicates) {
            const seen = new Set();
            tickets = tickets.filter(item => {
                if (seen.has(item.ticket)) return false;
                seen.add(item.ticket);
                return true;
            });
        }

        if (tickets.length === 0) {
            showStatus('No se encontraron tickets válidos', 'warning');
            return;
        }

        appState.allTickets = tickets;
        appState.activeParticipants = [...tickets];
        
        showStatus(`✓ Carga exitosa: ${tickets.length} tickets encontrados`, 'success');
        updateUI();
        elements.girarBtn.disabled = false;
        
    } catch (error) {
        showStatus('Error al procesar datos: ' + error.message, 'danger');
    }
}

// ===== ENCONTRAR COLUMNA DE TICKETS =====
function findTicketColumn(columns) {
    const possibleNames = [
        'N° TICKET', 'N°TICKET', 'N TICKET', 'TICKET', 
        'Nº TICKET', 'NºTICKET', 'NO TICKET', 'NUM TICKET',
        'NUMERO DE TICKET', 'NUMERO TICKET', 'No. TICKET'
    ];
    
    for (const col of columns) {
        const normalizedCol = col.toUpperCase().trim();
        if (possibleNames.some(name => normalizedCol.includes(name.toUpperCase()))) {
            return col;
        }
    }
    
    return columns[0];
}

// ===== ENCONTRAR COLUMNA DE NOMBRES =====
function findNameColumn(columns) {
    const possibleNames = [
        'TITULAR', 'NOMBRE', 'NOMBRE COMPLETO', 'NOMBRES',
        'PARTICIPANTE', 'CLIENTE', 'PERSONA'
    ];
    
    for (const col of columns) {
        const normalizedCol = col.toUpperCase().trim();
        if (possibleNames.some(name => normalizedCol === name)) {
            return col;
        }
    }
    
    return null;
}

// ===== TOGGLE DE DUPLICADOS =====
function handleDuplicatesToggle(e) {
    appState.allowDuplicates = e.target.checked;
    if (appState.allTickets.length > 0) {
        if (!appState.allowDuplicates) {
            const seen = new Set();
            appState.allTickets = appState.allTickets.filter(item => {
                if (seen.has(item.ticket)) return false;
                seen.add(item.ticket);
                return true;
            });
            appState.activeParticipants = appState.activeParticipants.filter(item => {
                if (seen.has(item.ticket)) return false;
                seen.add(item.ticket);
                return true;
            });
        }
        updateUI();
    }
}

// ===== ACTUALIZAR UI =====
function updateUI() {
    updateTicketCount();
    renderParticipants();
    renderWinners();
}

// ===== ACTUALIZAR CONTADOR =====
function updateTicketCount() {
    elements.ticketCount.textContent = appState.activeParticipants.length;
}

// ===== RENDERIZAR PARTICIPANTES =====
function renderParticipants() {
    if (appState.activeParticipants.length === 0) {
        elements.participantsList.innerHTML = '<p class="text-muted text-center">No hay participantes activos</p>';
        return;
    }

    const html = appState.activeParticipants
        .map(item => `<span class="badge bg-primary ticket-badge participant-enter" title="${item.name}">${item.ticket}</span>`)
        .join('');
    
    elements.participantsList.innerHTML = html;
}

// ===== RENDERIZAR GANADORES =====
function renderWinners() {
    if (appState.winners.length === 0) {
        elements.winnersPanel.innerHTML = '<p class="text-muted text-center">Los ganadores aparecerán aquí</p>';
        elements.exportBtn.disabled = true;
        return;
    }

    const html = appState.winners
        .map((winner, index) => `
            <div class="card winner-card mb-2">
                <div class="card-body p-2">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="mb-0">Premio ${winner.prize}</h6>
                            <span class="badge bg-warning winner-badge">${winner.ticket}</span>
                            <p class="mb-0 mt-1 small text-muted">${winner.name}</p>
                        </div>
                        <i class="bi bi-trophy-fill text-warning fs-4"></i>
                    </div>
                    <small class="text-muted">${new Date(winner.timestamp).toLocaleString()}</small>
                </div>
            </div>
        `)
        .join('');
    
    elements.winnersPanel.innerHTML = html;
    elements.exportBtn.disabled = false;
}

// ===== INICIAR SORTEO =====
async function startSorteo() {
    if (appState.isSpinning) return;
    
    const selectedOption = parseInt(document.querySelector('input[name="sorteoOpcion"]:checked').value);
    
    if (appState.activeParticipants.length < selectedOption) {
        showSorteoMessage(`No hay suficientes participantes. Se necesitan al menos ${selectedOption} para la opción seleccionada.`, 'danger');
        return;
    }

    appState.isSpinning = true;
    elements.girarBtn.disabled = true;
    elements.sorteoProcess.classList.remove('d-none');
    elements.processList.innerHTML = '';
    
    showSorteoMessage(`Iniciando sorteo con Opción ${selectedOption}...`, 'info');

    try {
        const results = [];
        
        for (let i = 0; i < selectedOption; i++) {
            const participant = await spinRoulette();
            results.push(participant);
            
            const isWinner = (i === selectedOption - 1);
            addProcessItem(participant, i + 1, isWinner);
            
            if (!isWinner) {
                showSorteoMessage(`Número ${i + 1}: ${participant.ticket} - ${participant.name} (continúa en juego)`, 'warning');
            }
            
            if (i < selectedOption - 1) {
                await sleep(1500);
            }
        }

        const winner = results[selectedOption - 1];
        
        appState.activeParticipants = appState.activeParticipants.filter(p => p.ticket !== winner.ticket);
        
        appState.winners.push({
            ticket: winner.ticket,
            name: winner.name,
            prize: appState.currentPrize,
            timestamp: Date.now(),
            option: selectedOption
        });
        
        appState.currentPrize++;
        
        showConfetti();
        showWinnerModal(winner, appState.currentPrize - 1);
        showSorteoMessage(`¡Ganador del Premio ${appState.currentPrize - 1}: ${winner.ticket} - ${winner.name}!`, 'success');
        
        updateUI();
        saveStateToLocalStorage();
        
    } catch (error) {
        showSorteoMessage('Error durante el sorteo: ' + error.message, 'danger');
    } finally {
        appState.isSpinning = false;
        elements.girarBtn.disabled = appState.activeParticipants.length === 0;
    }
}

// ===== GIRAR RULETA =====
function spinRoulette() {
    return new Promise((resolve) => {
        const duration = 3000;
        const interval = 50;
        const iterations = duration / interval;
        let currentIteration = 0;

        elements.ruletaDisplay.classList.add('ruleta-spinning');
        
        const spinInterval = setInterval(() => {
            const randomParticipant = appState.activeParticipants[
                Math.floor(Math.random() * appState.activeParticipants.length)
            ];
            elements.currentNumber.textContent = randomParticipant.ticket;
            
            currentIteration++;
            
            if (currentIteration >= iterations) {
                clearInterval(spinInterval);
                elements.ruletaDisplay.classList.remove('ruleta-spinning');
                elements.ruletaDisplay.classList.add('ruleta-slowing');
                
                const finalParticipant = appState.activeParticipants[
                    Math.floor(Math.random() * appState.activeParticipants.length)
                ];
                
                setTimeout(() => {
                    elements.currentNumber.textContent = finalParticipant.ticket;
                    elements.ruletaDisplay.classList.remove('ruleta-slowing');
                    elements.ruletaDisplay.classList.add('winner-pulse');
                    
                    setTimeout(() => {
                        elements.ruletaDisplay.classList.remove('winner-pulse');
                        resolve(finalParticipant);
                    }, 2000);
                }, 300);
            }
        }, interval);
    });
}

// ===== AGREGAR ITEM AL PROCESO =====
function addProcessItem(participant, step, isWinner) {
    const itemClass = isWinner ? 'winner' : 'skipped';
    const icon = isWinner ? 'bi-trophy-fill' : 'bi-arrow-right';
    const label = isWinner ? 'GANADOR' : 'Continúa';
    const badgeClass = isWinner ? 'bg-success' : 'bg-warning';
    
    const html = `
        <div class="process-item ${itemClass}">
            <i class="bi ${icon}"></i>
            <span class="badge ${badgeClass}">${participant.ticket}</span>
            <span class="small">${participant.name}</span>
            <span class="ms-auto">${step}° - ${label}</span>
        </div>
    `;
    
    elements.processList.insertAdjacentHTML('beforeend', html);
}

// ===== MOSTRAR CONFETI =====
function showConfetti() {
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#ffc107', '#28a745', '#17a2b8', '#dc3545']
        });
        confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#ffc107', '#28a745', '#17a2b8', '#dc3545']
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

// ===== MOSTRAR MODAL DE GANADOR =====
function showWinnerModal(participant, prize) {
    document.getElementById('winnerTicketDisplay').textContent = participant.ticket;
    document.getElementById('winnerNameDisplay').textContent = participant.name;
    document.getElementById('winnerPrizeDisplay').textContent = `Premio #${prize}`;
    
    const modal = new bootstrap.Modal(document.getElementById('winnerModal'));
    modal.show();
}

// ===== MOSTRAR MENSAJE DE SORTEO =====
function showSorteoMessage(message, type) {
    elements.sorteoMessage.className = `alert alert-${type} text-center`;
    elements.sorteoMessage.textContent = message;
    elements.sorteoMessage.classList.remove('d-none');
}

// ===== MOSTRAR STATUS =====
function showStatus(message, type) {
    elements.loadStatus.className = `alert alert-${type}`;
    elements.loadStatus.textContent = message;
    elements.loadStatus.classList.remove('d-none');
    
    if (type === 'success') {
        setTimeout(() => {
            elements.loadStatus.classList.add('d-none');
        }, 3000);
    }
}

// ===== HELPER: SLEEP =====
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== EXPORTAR GANADORES A CSV =====
function exportWinners() {
    if (appState.winners.length === 0) return;

    const headers = ['Premio', 'Ticket', 'Nombre', 'Fecha y Hora'];
    const rows = appState.winners.map(w => [
        w.prize,
        w.ticket,
        w.name,
        new Date(w.timestamp).toLocaleString()
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
        csv += row.map(field => `"${field}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `ganadores_sorteo_${Date.now()}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSorteoMessage('Ganadores exportados exitosamente', 'success');
}

// ===== GUARDAR ESTADO EN LOCALSTORAGE =====
function saveStateToLocalStorage() {
    try {
        const state = {
            allTickets: appState.allTickets,
            activeParticipants: appState.activeParticipants,
            winners: appState.winners,
            currentPrize: appState.currentPrize,
            allowDuplicates: appState.allowDuplicates
        };
        
        localStorage.setItem('sorteoState', JSON.stringify(state));
        
        const toast = document.createElement('div');
        toast.className = 'alert alert-success position-fixed top-0 end-0 m-3';
        toast.style.zIndex = '9999';
        toast.textContent = '✓ Estado guardado';
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 2000);
        
    } catch (error) {
        console.error('Error al guardar estado:', error);
    }
}

// ===== CARGAR ESTADO DESDE LOCALSTORAGE =====
function loadStateFromLocalStorage() {
    try {
        const savedState = localStorage.getItem('sorteoState');
        if (!savedState) return;

        const state = JSON.parse(savedState);
        
        appState.allTickets = state.allTickets || [];
        appState.activeParticipants = state.activeParticipants || [];
        appState.winners = state.winners || [];
        appState.currentPrize = state.currentPrize || 1;
        appState.allowDuplicates = state.allowDuplicates || false;
        
        elements.allowDuplicates.checked = appState.allowDuplicates;
        
        if (appState.allTickets.length > 0) {
            updateUI();
            elements.girarBtn.disabled = appState.activeParticipants.length === 0;
            showStatus('Estado anterior restaurado', 'info');
        }
        
    } catch (error) {
        console.error('Error al cargar estado:', error);
    }
}

// ===== RESETEAR APLICACIÓN =====
function resetApp() {
    if (confirm('¿Estás completamente seguro? Esta acción no se puede deshacer.')) {
        appState.allTickets = [];
        appState.activeParticipants = [];
        appState.winners = [];
        appState.currentPrize = 1;
        appState.isSpinning = false;
        
        elements.fileInput.value = '';
        elements.oneDriveUrl.value = '';
        elements.currentNumber.textContent = '?';
        elements.sorteoMessage.classList.add('d-none');
        elements.sorteoProcess.classList.add('d-none');
        elements.girarBtn.disabled = true;
        
        localStorage.removeItem('sorteoState');
        
        updateUI();
        showStatus('Aplicación reiniciada', 'success');
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('resetModal'));
        modal.hide();
    }
}

// ===== PREVENIR CIERRE ACCIDENTAL =====
window.addEventListener('beforeunload', (e) => {
    if (appState.activeParticipants.length > 0 || appState.winners.length > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
});