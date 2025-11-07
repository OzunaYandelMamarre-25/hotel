
        // Inicialización adicional para las nuevas funcionalidades
        document.addEventListener('DOMContentLoaded', function() {
            // Configurar búsqueda y filtros
            setupSearchAndFilters();
            
            // Configurar eventos de backup
            setupBackupEvents();
            
            // Configurar validación en tiempo real
            setupRealTimeValidation();
        });

        function setupSearchAndFilters() {
            // Búsqueda de habitaciones
            const roomSearch = document.getElementById('room-search');
            const roomSearchBtn = document.getElementById('room-search-btn');
            
            if (roomSearch && roomSearchBtn) {
                const performRoomSearch = () => {
                    const query = roomSearch.value;
                    const typeFilter = document.getElementById('room-type-filter').value;
                    const statusFilter = document.getElementById('room-status-filter').value;
                    const minPrice = document.getElementById('room-price-min').value;
                    const maxPrice = document.getElementById('room-price-max').value;
                    
                    const filters = {
                        type: typeFilter,
                        status: statusFilter,
                        minPrice: minPrice ? parseFloat(minPrice) : null,
                        maxPrice: maxPrice ? parseFloat(maxPrice) : null
                    };
                    
                    if (window.HotelApp && window.HotelApp.SearchSystem) {
                        const results = window.HotelApp.SearchSystem.searchRooms(query, filters);
                        updateRoomsTable(results);
                    }
                };
                
                roomSearchBtn.addEventListener('click', performRoomSearch);
                roomSearch.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') performRoomSearch();
                });
            }

            // Búsqueda de reservas
            const reservationSearch = document.getElementById('reservation-search');
            const reservationSearchBtn = document.getElementById('reservation-search-btn');
            
            if (reservationSearch && reservationSearchBtn) {
                const performReservationSearch = () => {
                    const query = reservationSearch.value;
                    const statusFilter = document.getElementById('reservation-status-filter').value;
                    const dateFrom = document.getElementById('reservation-date-from').value;
                    const dateTo = document.getElementById('reservation-date-to').value;
                    
                    const filters = {
                        status: statusFilter,
                        dateFrom: dateFrom,
                        dateTo: dateTo
                    };
                    
                    if (window.HotelApp && window.HotelApp.SearchSystem) {
                        const results = window.HotelApp.SearchSystem.searchReservations(query, filters);
                        updateReservationsTable(results);
                    }
                };
                
                reservationSearchBtn.addEventListener('click', performReservationSearch);
                reservationSearch.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') performReservationSearch();
                });
            }
        }

        function setupBackupEvents() {
            const createBackupBtn = document.getElementById('create-backup-btn');
            const restoreBackupBtn = document.getElementById('restore-backup-btn');
            const restoreFile = document.getElementById('restore-file');
            
            if (createBackupBtn) {
                createBackupBtn.addEventListener('click', () => {
                    if (window.HotelApp && window.HotelApp.exportData) {
                        window.HotelApp.exportData('json');
                    }
                });
            }
            
            if (restoreBackupBtn && restoreFile) {
                restoreBackupBtn.addEventListener('click', () => {
                    if (restoreFile.files.length > 0) {
                        const file = restoreFile.files[0];
                        const format = file.name.endsWith('.csv') ? 'csv' : 'json';
                        
                        if (window.HotelApp && window.HotelApp.importData) {
                            window.HotelApp.importData(file, format)
                                .then(() => {
                                    location.reload(); // Recargar para aplicar cambios
                                })
                                .catch(error => {
                                    console.error('Error importing data:', error);
                                    if (window.NotificationSystem) {
                                        window.NotificationSystem.show('Error al importar datos: ' + error.message, 'error');
                                    }
                                });
                        }
                    }
                });
            }
        }

        function setupRealTimeValidation() {
            // Validación en tiempo real para email
            const emailInput = document.getElementById('reservation-email');
            if (emailInput) {
                emailInput.addEventListener('blur', function() {
                    if (this.value && !window.HotelApp.ValidationSystem.isValidEmail(this.value)) {
                        this.style.borderColor = '#dc3545';
                    } else {
                        this.style.borderColor = '';
                    }
                });
            }

            // Validación de fechas
            const checkinInput = document.getElementById('reservation-checkin');
            const checkoutInput = document.getElementById('reservation-checkout');
            
            if (checkinInput && checkoutInput) {
                const validateDates = () => {
                    if (checkinInput.value && checkoutInput.value) {
                        const checkin = new Date(checkinInput.value);
                        const checkout = new Date(checkoutInput.value);
                        
                        if (checkin >= checkout) {
                            checkoutInput.style.borderColor = '#dc3545';
                        } else {
                            checkoutInput.style.borderColor = '';
                        }
                    }
                };
                
                checkinInput.addEventListener('change', validateDates);
                checkoutInput.addEventListener('change', validateDates);
            }
        }

        function updateRoomsTable(rooms) {
            const tbody = document.getElementById('rooms-table-body');
            if (!tbody) return;
            
            tbody.innerHTML = '';
            
            rooms.forEach(room => {
                const row = document.createElement('tr');
                let statusClass = '';
                let statusText = '';
                
                switch(room.status) {
                    case 'available':
                        statusClass = 'status-available';
                        statusText = 'Disponible';
                        break;
                    case 'occupied':
                        statusClass = 'status-occupied';
                        statusText = 'Ocupada';
                        break;
                    case 'reserved':
                        statusClass = 'status-reserved';
                        statusText = 'Reservada';
                        break;
                }
                
                const amenities = room.amenities ? room.amenities.join(', ') : '';
                
                row.innerHTML = `
                    <td>${room.number}</td>
                    <td>${room.type}</td>
                    <td>${formatCurrency(room.price)}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>${amenities}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn edit-btn" data-id="${room.id}">Editar</button>
                            <button class="action-btn delete-btn" data-id="${room.id}">Eliminar</button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }

        function updateReservationsTable(reservations) {
            const tbody = document.getElementById('reservations-table-body');
            if (!tbody) return;
            
            tbody.innerHTML = '';
            
            reservations.forEach(reservation => {
                const row = document.createElement('tr');
                let statusClass = '';
                let statusText = '';
                
                switch(reservation.status) {
                    case 'reserved':
                        statusClass = 'status-reserved';
                        statusText = 'Reservada';
                        break;
                    case 'confirmed':
                        statusClass = 'status-available';
                        statusText = 'Confirmada';
                        break;
                    case 'checked-in':
                        statusClass = 'status-occupied';
                        statusText = 'Check-in';
                        break;
                    case 'checked-out':
                        statusClass = 'status-available';
                        statusText = 'Check-out';
                        break;
                    case 'cancelled':
                        statusClass = 'status-occupied';
                        statusText = 'Cancelada';
                        break;
                }
                
                row.innerHTML = `
                    <td>#${reservation.id}</td>
                    <td>${reservation.customer}</td>
                    <td>${reservation.roomNumber}</td>
                    <td>${formatDate(reservation.checkIn)}</td>
                    <td>${formatDate(reservation.checkOut)}</td>
                    <td>${formatCurrency(reservation.total)}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn edit-btn" data-id="${reservation.id}" data-type="reservation">Editar</button>
                            <button class="action-btn delete-btn" data-id="${reservation.id}" data-type="reservation">Eliminar</button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }

        function formatCurrency(amount) {
            return new Intl.NumberFormat('es-NI', {
                style: 'currency',
                currency: 'NIO'
            }).format(amount);
        }

        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES');
        }
