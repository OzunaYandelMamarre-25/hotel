// =============================================
// MEJORAS PRINCIPALES IMPLEMENTADAS:
// 1. Sistema de estado más robusto con persistencia
// 2. Manejo de errores mejorado
// 3. Optimización de rendimiento
// 4. Funcionalidades adicionales
// 5. Código más modular y mantenible
// =============================================

// Estado global de la aplicación con persistencia
class AppStateManager {
    constructor() {
        this.state = {
            currentTab: 'dashboard',
            modalOpen: false,
            currentView: 'month',
            selectedDate: new Date(),
            rooms: [],
            reservations: [],
            settings: {},
            isLoading: false,
            animationsEnabled: true,
            userPreferences: {
                theme: 'light',
                language: 'es',
                notifications: true
            }
        };
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.setupAutoSave();
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.saveToLocalStorage();
        this.notifySubscribers();
    }

    getState() {
        return { ...this.state };
    }

    saveToLocalStorage() {
        try {
            const stateToSave = {
                rooms: this.state.rooms,
                reservations: this.state.reservations,
                settings: this.state.settings,
                userPreferences: this.state.userPreferences
            };
            localStorage.setItem('hotel-las-colinas-state', JSON.stringify(stateToSave));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    loadFromLocalStorage() {
        try {
            const saved = localStorage.getItem('hotel-las-colinas-state');
            if (saved) {
                const parsed = JSON.parse(saved);
                this.state = { ...this.state, ...parsed };
            } else {
                this.loadDefaultData();
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            this.loadDefaultData();
        }
    }

    loadDefaultData() {
        this.state.rooms = this.getDefaultRooms();
        this.state.reservations = this.getDefaultReservations();
        this.state.settings = this.getDefaultSettings();
    }

    getDefaultRooms() {
        return [
            { id: 1, number: "101", type: "Individual", price: 80, description: "Habitación individual con baño privado", status: "available", amenities: ["WiFi", "TV", "A/C"] },
            { id: 2, number: "102", type: "Doble", price: 120, description: "Habitación doble con vista al jardín", status: "available", amenities: ["WiFi", "TV", "A/C", "Vista"] },
            { id: 3, number: "103", type: "Suite", price: 200, description: "Suite con jacuzzi y balcón", status: "occupied", amenities: ["WiFi", "TV", "A/C", "Jacuzzi", "Balcón"] },
            // ... más habitaciones con amenities
        ];
    }

    getDefaultReservations() {
        return [
            { 
                id: 1, 
                roomId: 3, 
                roomNumber: "103", 
                customer: "Juan Pérez", 
                phone: "+5491123456789", 
                email: "juan@example.com", 
                checkIn: "2024-01-15", 
                checkOut: "2024-01-20", 
                total: 1000, 
                status: "checked-in",
                notes: "Cliente frecuente",
                guests: 2,
                specialRequests: "Cama extra"
            }
            // ... más reservas
        ];
    }

    getDefaultSettings() {
        return {
            hotelName: "Hotel Las Colinas",
            address: "Dirección del hotel",
            phone: "+505 1234 5678",
            email: "info@hotellascalinas.com",
            checkInTime: "15:00",
            checkOutTime: "12:00",
            taxes: 15,
            currency: "NIO"
        };
    }

    setupAutoSave() {
        // Auto-guardar cada 30 segundos cuando hay cambios
        setInterval(() => {
            if (this.hasUnsavedChanges) {
                this.saveToLocalStorage();
                this.hasUnsavedChanges = false;
            }
        }, 30000);
    }

    subscribe(callback) {
        this.subscribers.push(callback);
    }

    notifySubscribers() {
        this.subscribers.forEach(callback => callback(this.state));
    }
}

// Instancia global del estado
const AppState = new AppStateManager();

// =============================================
// SISTEMA DE CACHÉ PARA MEJORAR RENDIMIENTO
// =============================================

class CacheManager {
    constructor() {
        this.cache = new Map();
        this.defaultTTL = 5 * 60 * 1000; // 5 minutos
    }

    set(key, value, ttl = this.defaultTTL) {
        this.cache.set(key, {
            value,
            expiry: Date.now() + ttl
        });
    }

    get(key) {
        const item = this.cache.get(key);
        if (!item) return null;

        if (Date.now() > item.expiry) {
            this.cache.delete(key);
            return null;
        }

        return item.value;
    }

    delete(key) {
        this.cache.delete(key);
    }

    clear() {
        this.cache.clear();
    }
}

const cacheManager = new CacheManager();

// =============================================
// SISTEMA DE NOTIFICACIONES MEJORADO
// =============================================

class NotificationSystem {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        this.createContainer();
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.className = 'notifications-container';
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', duration = 4000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getIcon(type)}</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
            <div class="notification-progress"></div>
        `;

        this.container.appendChild(notification);

        // Animación de entrada
        this.animateIn(notification);

        // Configurar cierre
        this.setupCloseHandlers(notification, duration);

        return notification;
    }

    animateIn(notification) {
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(100%)';
            notification.style.opacity = '0';
            
            requestAnimationFrame(() => {
                notification.style.transition = `all 0.3s ${AnimationConfig.easings.smooth}`;
                notification.style.transform = 'translateX(0)';
                notification.style.opacity = '1';
            });
        });
    }

    setupCloseHandlers(notification, duration) {
        const closeBtn = notification.querySelector('.notification-close');
        const progressBar = notification.querySelector('.notification-progress');

        // Progress bar animation
        if (duration > 0) {
            progressBar.style.animation = `progress ${duration}ms linear`;
        }

        // Close on click
        closeBtn.addEventListener('click', () => this.hide(notification));

        // Auto-close
        if (duration > 0) {
            setTimeout(() => this.hide(notification), duration);
        }
    }

    hide(notification) {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    }
}

// =============================================
// SISTEMA DE VALIDACIÓN MEJORADO
// =============================================

class ValidationSystem {
    static validateRoom(roomData) {
        const errors = [];

        if (!roomData.number?.trim()) {
            errors.push('El número de habitación es requerido');
        }

        if (!roomData.type?.trim()) {
            errors.push('El tipo de habitación es requerido');
        }

        if (!roomData.price || roomData.price <= 0) {
            errors.push('El precio debe ser mayor a 0');
        }

        // Validar número único
        const state = AppState.getState();
        const existingRoom = state.rooms.find(r => 
            r.number === roomData.number && r.id !== roomData.id
        );
        if (existingRoom) {
            errors.push('Ya existe una habitación con este número');
        }

        return errors;
    }

    static validateReservation(reservationData) {
        const errors = [];

        if (!reservationData.customer?.trim()) {
            errors.push('El nombre del cliente es requerido');
        }

        if (!reservationData.roomId) {
            errors.push('La habitación es requerida');
        }

        if (!reservationData.checkIn) {
            errors.push('La fecha de check-in es requerida');
        }

        if (!reservationData.checkOut) {
            errors.push('La fecha de check-out es requerida');
        }

        if (reservationData.checkIn && reservationData.checkOut) {
            const checkIn = new Date(reservationData.checkIn);
            const checkOut = new Date(reservationData.checkOut);
            
            if (checkIn >= checkOut) {
                errors.push('La fecha de check-out debe ser posterior al check-in');
            }

            if (checkIn < new Date().setHours(0, 0, 0, 0)) {
                errors.push('La fecha de check-in no puede ser en el pasado');
            }
        }

        if (reservationData.email && !this.isValidEmail(reservationData.email)) {
            errors.push('El email no es válido');
        }

        return errors;
    }

    static isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
}

// =============================================
// SISTEMA DE BÚSQUEDA Y FILTRADO
// =============================================

class SearchSystem {
    static searchRooms(query, filters = {}) {
        const state = AppState.getState();
        let results = state.rooms;

        // Búsqueda por texto
        if (query) {
            const searchTerm = query.toLowerCase();
            results = results.filter(room => 
                room.number.toLowerCase().includes(searchTerm) ||
                room.type.toLowerCase().includes(searchTerm) ||
                room.description.toLowerCase().includes(searchTerm)
            );
        }

        // Filtros
        if (filters.type) {
            results = results.filter(room => room.type === filters.type);
        }

        if (filters.status) {
            results = results.filter(room => room.status === filters.status);
        }

        if (filters.minPrice) {
            results = results.filter(room => room.price >= filters.minPrice);
        }

        if (filters.maxPrice) {
            results = results.filter(room => room.price <= filters.maxPrice);
        }

        return results;
    }

    static searchReservations(query, filters = {}) {
        const state = AppState.getState();
        let results = state.reservations;

        if (query) {
            const searchTerm = query.toLowerCase();
            results = results.filter(reservation =>
                reservation.customer.toLowerCase().includes(searchTerm) ||
                reservation.roomNumber.toLowerCase().includes(searchTerm) ||
                reservation.email.toLowerCase().includes(searchTerm)
            );
        }

        if (filters.status) {
            results = results.filter(reservation => reservation.status === filters.status);
        }

        if (filters.dateFrom) {
            results = results.filter(reservation => 
                new Date(reservation.checkIn) >= new Date(filters.dateFrom)
            );
        }

        if (filters.dateTo) {
            results = results.filter(reservation => 
                new Date(reservation.checkOut) <= new Date(filters.dateTo)
            );
        }

        return results;
    }
}

// =============================================
// FUNCIONALIDADES AVANZADAS
// =============================================

class AdvancedFeatures {
    // Generar reportes avanzados
    static generateFinancialReport(startDate, endDate) {
        const state = AppState.getState();
        const reservations = state.reservations.filter(reservation => {
            const checkIn = new Date(reservation.checkIn);
            return checkIn >= new Date(startDate) && checkIn <= new Date(endDate);
        });

        const totalIncome = reservations.reduce((sum, r) => sum + r.total, 0);
        const reservationsCount = reservations.length;
        const averageStay = reservationsCount > 0 ? 
            reservations.reduce((sum, r) => {
                const nights = Math.ceil((new Date(r.checkOut) - new Date(r.checkIn)) / (1000 * 60 * 60 * 24));
                return sum + nights;
            }, 0) / reservationsCount : 0;

        return {
            period: { startDate, endDate },
            totalIncome,
            reservationsCount,
            averageStay: Math.round(averageStay),
            dailyAverage: totalIncome / Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)))
        };
    }

    // Calcular disponibilidad en tiempo real
    static checkRoomAvailability(roomId, checkIn, checkOut) {
        const state = AppState.getState();
        const conflictingReservations = state.reservations.filter(reservation => {
            if (reservation.roomId !== roomId) return false;
            
            const resCheckIn = new Date(reservation.checkIn);
            const resCheckOut = new Date(reservation.checkOut);
            const newCheckIn = new Date(checkIn);
            const newCheckOut = new Date(checkOut);

            return (
                (newCheckIn >= resCheckIn && newCheckIn < resCheckOut) ||
                (newCheckOut > resCheckIn && newCheckOut <= resCheckOut) ||
                (newCheckIn <= resCheckIn && newCheckOut >= resCheckOut)
            );
        });

        return {
            available: conflictingReservations.length === 0,
            conflictingReservations
        };
    }

    // Generar estadísticas avanzadas
    static generateAdvancedStats() {
        const state = AppState.getState();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentReservations = state.reservations.filter(r => 
            new Date(r.checkIn) >= thirtyDaysAgo
        );

        const revenueByRoomType = {};
        const occupancyByRoomType = {};
        
        state.rooms.forEach(room => {
            const roomReservations = recentReservations.filter(r => r.roomId === room.id);
            revenueByRoomType[room.type] = (revenueByRoomType[room.type] || 0) + 
                roomReservations.reduce((sum, r) => sum + r.total, 0);
            
            // Calcular días ocupados
            const occupiedDays = roomReservations.reduce((sum, r) => {
                const nights = Math.ceil((new Date(r.checkOut) - new Date(r.checkIn)) / (1000 * 60 * 60 * 24));
                return sum + nights;
            }, 0);
            
            occupancyByRoomType[room.type] = ((occupiedDays / 30) * 100).toFixed(1);
        });

        return {
            revenueByRoomType,
            occupancyByRoomType,
            totalRecentRevenue: recentReservations.reduce((sum, r) => sum + r.total, 0),
            averageBookingValue: recentReservations.length > 0 ? 
                recentReservations.reduce((sum, r) => sum + r.total, 0) / recentReservations.length : 0
        };
    }
}

// =============================================
// OPTIMIZACIONES DE RENDIMIENTO
// =============================================

class PerformanceOptimizer {
    static debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }

    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    static lazyLoadImages() {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// =============================================
// MANEJO DE ERRORES GLOBAL
// =============================================

class ErrorHandler {
    static init() {
        window.addEventListener('error', this.handleGlobalError.bind(this));
        window.addEventListener('unhandledrejection', this.handlePromiseRejection.bind(this));
    }

    static handleGlobalError(event) {
        console.error('Error global:', event.error);
        NotificationSystem.show('Ha ocurrido un error inesperado', 'error');
        
        // En un entorno de producción, enviar el error a un servicio de monitoreo
        this.reportError(event.error);
    }

    static handlePromiseRejection(event) {
        console.error('Promise rechazada:', event.reason);
        NotificationSystem.show('Error en operación asíncrona', 'error');
        this.reportError(event.reason);
    }

    static reportError(error) {
        // Integrar con servicio de monitoreo como Sentry, LogRocket, etc.
        if (typeof window.trackJs !== 'undefined') {
            window.trackJs.track(error);
        }
    }

    static async executeWithRetry(operation, maxRetries = 3, delay = 1000) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await operation();
            } catch (error) {
                if (attempt === maxRetries) throw error;
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
            }
        }
    }
}

// =============================================
// INICIALIZACIÓN MEJORADA
// =============================================

async function initializeAppWithLoading() {
    console.log('🚀 Inicializando aplicación Hotel Las Colinas...');
    
    try {
        // Inicializar sistemas
        ErrorHandler.init();
        
        const criticalResources = [
            { name: 'Configuración de la aplicación', type: 'config' },
            { name: 'Datos de habitaciones', type: 'data' },
            { name: 'Sistema de reservas', type: 'module' },
            { name: 'Interfaz de usuario', type: 'ui' },
            { name: 'Sistema de notificaciones', type: 'module' },
            { name: 'Panel de control', type: 'ui' },
            { name: 'Calendario', type: 'component' },
            { name: 'Estilos y temas', type: 'style' }
        ];

        loadingSystem.showLoadingScreen(criticalResources);

        // Carga en paralelo para mejor rendimiento
        await Promise.all([
            simulateRealResourceLoading(),
            initializeComponents(),
            loadInitialData()
        ]);

        // Actualizar interfaz
        await updateUI();

        loadingSystem.updateProgress(criticalResources.length, criticalResources.length, 'Completado!');
        
    } catch (error) {
        console.error('Error durante la inicialización:', error);
        loadingSystem.updateProgress(
            criticalResources.length, 
            criticalResources.length, 
            'Inicialización completada con advertencias'
        );
        NotificationSystem.show('Error en inicialización: ' + error.message, 'error');
    }
}

async function updateUI() {
    // Actualizar todos los componentes de la UI
    const updateTasks = [
        updateStats(),
        loadRoomsTable(),
        loadReservationsTable(),
        loadRecentReservations(),
        populateRoomSelect(),
        loadSettings(),
        generateCalendar(currentMonth, currentYear),
        updateDashboard()
    ];

    await Promise.all(updateTasks);
}

// =============================================
// FUNCIONES MEJORADAS EXISTENTES
// =============================================

function saveRoom() {
    console.log('saveRoom called');
    const id = document.getElementById('room-id').value;
    const number = document.getElementById('room-number').value.trim();
    const type = document.getElementById('room-type').value;
    const price = parseFloat(document.getElementById('room-price').value);
    const description = document.getElementById('room-description').value.trim();
    const amenities = Array.from(document.querySelectorAll('input[name="room-amenities"]:checked'))
        .map(checkbox => checkbox.value);

    const roomData = { id: id ? parseInt(id) : null, number, type, price, description, amenities };

    // Validación
    const errors = ValidationSystem.validateRoom(roomData);
    if (errors.length > 0) {
        NotificationSystem.show(errors.join(', '), 'error');
        return;
    }

    try {
        const state = AppState.getState();
        
        if (id) {
            // Editar habitación existente
            const index = state.rooms.findIndex(r => r.id === parseInt(id));
            if (index !== -1) {
                state.rooms[index] = {
                    ...state.rooms[index],
                    ...roomData
                };
                NotificationSystem.show('Habitación actualizada correctamente', 'success');
            }
        } else {
            // Agregar nueva habitación
            const newId = state.rooms.length > 0 ? Math.max(...state.rooms.map(r => r.id)) + 1 : 1;
            state.rooms.push({
                ...roomData,
                id: newId,
                status: 'available'
            });
            NotificationSystem.show('Habitación agregada correctamente', 'success');
        }

        AppState.setState({ rooms: state.rooms });
        updateUI();
        closeModal('room-modal');
        
    } catch (error) {
        console.error('Error saving room:', error);
        NotificationSystem.show('Error al guardar la habitación', 'error');
    }
}

function saveReservation() {
    const id = document.getElementById('reservation-id').value;
    const roomId = parseInt(document.getElementById('reservation-room').value);
    const status = document.getElementById('reservation-status').value;
    const checkIn = document.getElementById('reservation-checkin').value;
    const checkOut = document.getElementById('reservation-checkout').value;
    const customer = document.getElementById('reservation-customer').value.trim();
    const phone = document.getElementById('reservation-phone').value.trim();
    const email = document.getElementById('reservation-email').value.trim();
    const total = parseFloat(document.getElementById('reservation-total').value);
    const notes = document.getElementById('reservation-notes').value.trim();
    const guests = parseInt(document.getElementById('reservation-guests').value) || 1;

    const reservationData = {
        id: id ? parseInt(id) : null,
        roomId,
        status,
        checkIn,
        checkOut,
        customer,
        phone,
        email,
        total,
        notes,
        guests
    };

    // Validación
    const errors = ValidationSystem.validateReservation(reservationData);
    if (errors.length > 0) {
        NotificationSystem.show(errors.join(', '), 'error');
        return;
    }

    // Verificar disponibilidad
    const availability = AdvancedFeatures.checkRoomAvailability(roomId, checkIn, checkOut);
    if (!availability.available && !id) {
        NotificationSystem.show('La habitación no está disponible en las fechas seleccionadas', 'error');
        return;
    }

    try {
        const state = AppState.getState();
        const room = state.rooms.find(r => r.id === roomId);

        if (id) {
            // Editar reserva existente
            const index = state.reservations.findIndex(r => r.id === parseInt(id));
            if (index !== -1) {
                state.reservations[index] = {
                    ...state.reservations[index],
                    ...reservationData,
                    roomNumber: room.number
                };
                NotificationSystem.show('Reserva actualizada correctamente', 'success');
            }
        } else {
            // Agregar nueva reserva
            const newId = state.reservations.length > 0 ? Math.max(...state.reservations.map(r => r.id)) + 1 : 1;
            state.reservations.push({
                ...reservationData,
                id: newId,
                roomNumber: room.number
            });

            // Actualizar estado de la habitación
            if (status === 'reserved' || status === 'confirmed') {
                updateRoomStatus(roomId, 'reserved');
            } else if (status === 'checked-in') {
                updateRoomStatus(roomId, 'occupied');
            }
            NotificationSystem.show('Reserva creada correctamente', 'success');
        }

        AppState.setState({ reservations: state.reservations });
        updateUI();
        closeModal('reservation-modal');
        
    } catch (error) {
        console.error('Error saving reservation:', error);
        NotificationSystem.show('Error al guardar la reserva', 'error');
    }
}

// =============================================
// NUEVAS FUNCIONALIDADES
// =============================================

// Exportar datos en múltiples formatos
function exportData(format = 'json') {
    const state = AppState.getState();
    let data, mimeType, extension;

    switch (format) {
        case 'json':
            data = JSON.stringify(state, null, 2);
            mimeType = 'application/json';
            extension = 'json';
            break;
        case 'csv':
            data = convertToCSV(state);
            mimeType = 'text/csv';
            extension = 'csv';
            break;
        case 'excel':
            // Usar una librería como SheetJS en producción
            data = convertToExcel(state);
            mimeType = 'application/vnd.ms-excel';
            extension = 'xlsx';
            break;
        default:
            throw new Error('Formato no soportado');
    }

    const blob = new Blob([data], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `hotel-las-colinas-backup.${extension}`;
    link.click();
    
    NotificationSystem.show(`Datos exportados en formato ${format.toUpperCase()}`, 'success');
}

// Importar datos
function importData(file, format = 'json') {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                let data;
                switch (format) {
                    case 'json':
                        data = JSON.parse(e.target.result);
                        break;
                    case 'csv':
                        data = parseCSV(e.target.result);
                        break;
                    default:
                        reject(new Error('Formato no soportado'));
                        return;
                }

                // Validar datos antes de importar
                if (validateImportedData(data)) {
                    AppState.setState(data);
                    updateUI();
                    NotificationSystem.show('Datos importados correctamente', 'success');
                    resolve();
                } else {
                    reject(new Error('Datos importados no válidos'));
                }
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => reject(new Error('Error leyendo el archivo'));
        reader.readAsText(file);
    });
}

// Sistema de backups automáticos
class BackupSystem {
    constructor() {
        this.backupInterval = 24 * 60 * 60 * 1000; // 24 horas
        this.maxBackups = 7; // Mantener 7 backups
        this.init();
    }

    init() {
        // Realizar backup automático cada 24 horas
        setInterval(() => this.createAutoBackup(), this.backupInterval);
        
        // También hacer backup cuando la página se cierre
        window.addEventListener('beforeunload', () => this.createAutoBackup());
    }

    createAutoBackup() {
        const state = AppState.getState();
        const backup = {
            data: state,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };

        const backups = this.getBackups();
        backups.unshift(backup);

        // Mantener solo los últimos maxBackups
        if (backups.length > this.maxBackups) {
            backups.splice(this.maxBackups);
        }

        localStorage.setItem('hotel-las-colinas-backups', JSON.stringify(backups));
    }

    getBackups() {
        const backups = localStorage.getItem('hotel-las-colinas-backups');
        return backups ? JSON.parse(backups) : [];
    }

    restoreBackup(backupIndex) {
        const backups = this.getBackups();
        const backup = backups[backupIndex];
        
        if (backup) {
            AppState.setState(backup.data);
            updateUI();
            NotificationSystem.show('Backup restaurado correctamente', 'success');
            return true;
        }
        return false;
    }
}

// =============================================
// INICIALIZACIÓN FINAL MEJORADA
// =============================================

// Inicializar todos los sistemas
const notificationSystem = new NotificationSystem();
const backupSystem = new BackupSystem();

document.addEventListener('DOMContentLoaded', function() {
    // Verificar compatibilidad del navegador
    if (!checkBrowserCompatibility()) {
        showCompatibilityWarning();
        return;
    }

    initializeAppWithLoading();
});

function checkBrowserCompatibility() {
    const features = {
        localStorage: !!window.localStorage,
        intersectionObserver: !!window.IntersectionObserver,
        promise: !!window.Promise,
        fetch: !!window.fetch
    };

    return Object.values(features).every(feature => feature);
}

function showCompatibilityWarning() {
    const warning = document.createElement('div');
    warning.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        background: #ff6b6b;
        color: white;
        padding: 1rem;
        text-align: center;
        z-index: 10000;
        font-family: Arial, sans-serif;
    `;
    warning.innerHTML = `
        <strong>Advertencia de compatibilidad:</strong> 
        Su navegador no soporta todas las características necesarias. 
        Por favor, actualice a una versión moderna de Chrome, Firefox, Safari o Edge.
    `;
    document.body.appendChild(warning);
}

// Exportar funcionalidades para uso global
window.HotelApp = {
    AppState,
    NotificationSystem: notificationSystem,
    ValidationSystem,
    SearchSystem,
    AdvancedFeatures,
    exportData,
    importData
};