// ============================================
// FIREBASE CONFIGURATION
// ============================================
// TODO: Replace this with YOUR Firebase config from Firebase Console
// Instructions at the bottom of this file
const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
let database;
let isFirebaseConfigured = false;

try {
    if (firebaseConfig.apiKey !== "YOUR_API_KEY_HERE") {
        firebase.initializeApp(firebaseConfig);
        database = firebase.database();
        isFirebaseConfigured = true;
        console.log("✅ Firebase connected successfully!");
    } else {
        console.warn("⚠️  Firebase not configured. Using localStorage fallback.");
        isFirebaseConfigured = false;
    }
} catch (error) {
    console.error("Firebase initialization error:", error);
    isFirebaseConfigured = false;
}

// ============================================
// DATA STORAGE
// ============================================
let tripData = {
    participants: 4,
    tripTitle: "Thailand Adventure 2026",
    tripDates: "May 1-10, 2026",
    travelers: ['Max', 'Emily', 'Brianna', 'Papa'],
    flights: [],
    hotels: [],
    dailyActivities: [],
    foodList: [],
    packingList: [],
    todoList: [],
    costs: []
};

let isEditMode = false;

// ============================================
// INITIALIZE APP
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeParticipantCounter();
    
    if (isFirebaseConfigured) {
        loadFromFirebase();
    } else {
        loadFromLocalStorage();
        initializeSampleData();
        renderAll();
    }
});

// ============================================
// FIREBASE FUNCTIONS
// ============================================
function loadFromFirebase() {
    database.ref('tripData').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            tripData = data;
            document.getElementById('tripTitle').textContent = tripData.tripTitle || "Thailand Adventure 2026";
            document.getElementById('tripDates').textContent = tripData.tripDates || "May 7-17, 2026";
            document.getElementById('participantCount').value = tripData.participants || 4;
            renderAll();
        } else {
            // Initialize with sample data if database is empty
            initializeSampleData();
            saveToFirebase();
        }
    }, (error) => {
        console.error("Firebase read error:", error);
        alert("Error loading data from Firebase. Check console for details.");
    });
}

function saveToFirebase() {
    if (isFirebaseConfigured) {
        database.ref('tripData').set(tripData)
            .then(() => {
                console.log("✅ Data saved to Firebase");
            })
            .catch((error) => {
                console.error("Firebase write error:", error);
                alert("Error saving to Firebase. Check console for details.");
            });
    } else {
        saveToLocalStorage();
    }
}

// ============================================
// LOCALSTORAGE FALLBACK
// ============================================
function loadFromLocalStorage() {
    const saved = localStorage.getItem('thailandTripData');
    if (saved) {
        tripData = JSON.parse(saved);
        document.getElementById('tripTitle').textContent = tripData.tripTitle || "Thailand Adventure 2026";
        document.getElementById('tripDates').textContent = tripData.tripDates || "May 7-17, 2026";
        document.getElementById('participantCount').value = tripData.participants || 4;
    }
}

function saveToLocalStorage() {
    localStorage.setItem('thailandTripData', JSON.stringify(tripData));
}

function saveData() {
    if (isFirebaseConfigured) {
        saveToFirebase();
    } else {
        saveToLocalStorage();
    }
}

// ============================================
// EDIT MODE TOGGLE
// ============================================
function toggleEditMode() {
    const password = "thai";
    const btn = document.getElementById('editModeBtn');
    const container = document.querySelector('.container');
    
    if (!isEditMode) {
        const userPassword = prompt("Enter password to edit:");
        if (userPassword === password) {
            isEditMode = true;
            container.classList.remove('view-mode');
            btn.innerHTML = '<i class="fas fa-lock-open"></i> Lock Editing';
            btn.classList.add('unlocked');
            document.getElementById('tripTitle').contentEditable = true;
            document.getElementById('tripDates').contentEditable = true;
            
            // Make overview sections and headings editable
            const overviewSections = [
                'overviewIntro', 'overviewBangkok', 'overviewPhiPhi',
                'overviewCulture', 'overviewWeather', 'overviewTips',
                'overviewClosing', 'overviewSignature',
                'overviewDestinationsHeading', 'overviewCultureHeading', 
                'overviewWeatherHeading', 'overviewTipsHeading'
            ];
            overviewSections.forEach(id => {
                const element = document.getElementById(id);
                if (element) element.contentEditable = true;
            });
        } else if (userPassword !== null) {
            alert("Incorrect password!");
        }
    } else {
        isEditMode = false;
        container.classList.add('view-mode');
        btn.innerHTML = '<i class="fas fa-lock"></i> Unlock to Edit';
        btn.classList.remove('unlocked');
        document.getElementById('tripTitle').contentEditable = false;
        document.getElementById('tripDates').contentEditable = false;
        
        // Make overview sections and headings non-editable
        const overviewSections = [
            'overviewIntro', 'overviewBangkok', 'overviewPhiPhi',
            'overviewCulture', 'overviewWeather', 'overviewTips',
            'overviewClosing', 'overviewSignature',
            'overviewDestinationsHeading', 'overviewCultureHeading',
            'overviewWeatherHeading', 'overviewTipsHeading'
        ];
        overviewSections.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.contentEditable = false;
                // Save changes
                saveData();
            }
        });
    }
}

// Initialize in view mode
document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.container').classList.add('view-mode');
});

// Save title/dates on blur
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('tripTitle').addEventListener('blur', function() {
        tripData.tripTitle = this.textContent;
        saveData();
    });
    
    document.getElementById('tripDates').addEventListener('blur', function() {
        tripData.tripDates = this.textContent;
        saveData();
    });
});

// ============================================
// TAB NAVIGATION
// ============================================
function initializeTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
}

// ============================================
// PARTICIPANT COUNTER
// ============================================
function initializeParticipantCounter() {
    const counter = document.getElementById('participantCount');
    counter.addEventListener('change', (e) => {
        tripData.participants = parseInt(e.target.value);
        saveData();
        updateCostBreakdown();
    });
}

// ============================================
// RENDER ALL
// ============================================
function renderAll() {
    renderTravelList();
    renderDailyActivities();
    renderFoodList();
    renderPackingList();
    renderTodoList();
    renderCosts();
    updateCostBreakdown();
}

// ============================================
// TRAVEL LIST (FLIGHTS & HOTELS COMBINED)
// ============================================
function renderTravelList() {
    const container = document.getElementById('travelList');
    
    // Combine flights and hotels with their dates for sorting
    const allItems = [
        ...tripData.flights.map(f => ({ ...f, type: 'flight', sortDate: f.date })),
        ...tripData.hotels.map(h => ({ ...h, type: 'hotel', sortDate: h.checkIn }))
    ];
    
    // Sort by date
    allItems.sort((a, b) => {
        if (!a.sortDate) return 1;
        if (!b.sortDate) return -1;
        return new Date(a.sortDate) - new Date(b.sortDate);
    });
    
    container.innerHTML = allItems.map(item => {
        if (item.type === 'flight') {
            return renderFlightItem(item);
        } else {
            return renderHotelItem(item);
        }
    }).join('');
}

function renderFlightItem(flight) {
    return `
        <div class="flight-item">
            <div class="item-header">
                <span class="item-title">✈️ ${flight.airline || 'New Flight'} ${flight.flightNumber || ''}</span>
                <div class="item-actions">
                    <button class="btn btn-danger" onclick="deleteFlight(${flight.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            <div class="item-content">
                <div class="item-field">
                    <label>Airline</label>
                    <input type="text" value="${flight.airline}" 
                           onchange="updateFlight(${flight.id}, 'airline', this.value)">
                </div>
                <div class="item-field">
                    <label>Flight Number</label>
                    <input type="text" value="${flight.flightNumber}" 
                           onchange="updateFlight(${flight.id}, 'flightNumber', this.value)">
                </div>
                <div class="item-field">
                    <label>Origin Airport</label>
                    <input type="text" value="${flight.from}" placeholder="JFK"
                           onchange="updateFlight(${flight.id}, 'from', this.value)">
                </div>
                <div class="item-field">
                    <label>Destination Airport</label>
                    <input type="text" value="${flight.to}" placeholder="BKK"
                           onchange="updateFlight(${flight.id}, 'to', this.value)">
                </div>
                <div class="item-field">
                    <label>Departure Date</label>
                    <input type="date" value="${flight.date}" 
                           onchange="updateFlight(${flight.id}, 'date', this.value)">
                </div>
                <div class="item-field">
                    <label>Departure Time (Local)</label>
                    <input type="text" value="${flight.time}" placeholder="10:30 AM"
                           onchange="updateFlight(${flight.id}, 'time', this.value)">
                </div>
                <div class="item-field">
                    <label>Arrival Date</label>
                    <input type="date" value="${flight.arrivalDate || ''}" 
                           onchange="updateFlight(${flight.id}, 'arrivalDate', this.value)">
                </div>
                <div class="item-field">
                    <label>Arrival Time (Local)</label>
                    <input type="text" value="${flight.arrivalTime || ''}" placeholder="2:30 PM"
                           onchange="updateFlight(${flight.id}, 'arrivalTime', this.value)">
                </div>
                <div class="item-field" style="grid-column: 1 / -1;">
                    <label>Notes</label>
                    <textarea onchange="updateFlight(${flight.id}, 'notes', this.value)">${flight.notes || ''}</textarea>
                </div>
            </div>
        </div>
    `;
}

function renderHotelItem(hotel) {
    return `
        <div class="hotel-item">
            <div class="item-header">
                <span class="item-title">🏨 ${hotel.name || 'New Hotel'}</span>
                <div class="item-actions">
                    <button class="btn btn-danger" onclick="deleteHotel(${hotel.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            <div class="item-content" style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div class="item-field">
                    <label>Hotel Name</label>
                    <input type="text" value="${hotel.name}" placeholder="Hotel name"
                           onchange="updateHotel(${hotel.id}, 'name', this.value)">
                </div>
                <div class="item-field">
                    <label>Location</label>
                    <input type="text" value="${hotel.location}" placeholder="City, neighborhood"
                           onchange="updateHotel(${hotel.id}, 'location', this.value)">
                </div>
                <div class="item-field">
                    <label>Check-In Date</label>
                    <input type="date" value="${hotel.checkIn}" 
                           onchange="updateHotel(${hotel.id}, 'checkIn', this.value)">
                </div>
                <div class="item-field">
                    <label>Check-In Time</label>
                    <input type="text" value="${hotel.checkInTime || ''}" placeholder="3:00 PM"
                           onchange="updateHotel(${hotel.id}, 'checkInTime', this.value)">
                </div>
                <div class="item-field">
                    <label>Check-Out Date</label>
                    <input type="date" value="${hotel.checkOut}" 
                           onchange="updateHotel(${hotel.id}, 'checkOut', this.value)">
                </div>
                <div class="item-field">
                    <label>Check-Out Time</label>
                    <input type="text" value="${hotel.checkOutTime || ''}" placeholder="11:00 AM"
                           onchange="updateHotel(${hotel.id}, 'checkOutTime', this.value)">
                </div>
                <div class="item-field" style="grid-column: 1 / -1;">
                    <label>Notes</label>
                    <textarea onchange="updateHotel(${hotel.id}, 'notes', this.value)" style="min-height: 60px;">${hotel.notes || ''}</textarea>
                </div>
            </div>
        </div>
    `;
}

// FLIGHT FUNCTIONS
function addFlight() {
    tripData.flights.push({
        id: Date.now(),
        airline: '',
        flightNumber: '',
        from: '',
        to: '',
        date: '',
        time: '',
        arrivalDate: '',
        arrivalTime: '',
        notes: ''
    });
    saveData();
    renderTravelList();
}

function updateFlight(id, field, value) {
    const flight = tripData.flights.find(f => f.id === id);
    if (flight) {
        flight[field] = value;
        saveData();
        renderTravelList();
    }
}

function deleteFlight(id) {
    if (confirm('Delete this flight?')) {
        tripData.flights = tripData.flights.filter(f => f.id !== id);
        saveData();
        renderTravelList();
    }
}

// HOTEL FUNCTIONS
function addHotel() {
    tripData.hotels.push({
        id: Date.now(),
        name: '',
        location: '',
        checkIn: '',
        checkInTime: '',
        checkOut: '',
        checkOutTime: '',
        notes: ''
    });
    saveData();
    renderTravelList();
}

function updateHotel(id, field, value) {
    const hotel = tripData.hotels.find(h => h.id === id);
    if (hotel) {
        hotel[field] = value;
        saveData();
        renderTravelList();
    }
}

function deleteHotel(id) {
    if (confirm('Delete this hotel?')) {
        tripData.hotels = tripData.hotels.filter(h => h.id !== id);
        saveData();
        renderTravelList();
    }
}

// ============================================
// DAILY ACTIVITIES
// ============================================
function renderDailyActivities() {
    const container = document.getElementById('dailyActivitiesList');
    container.innerHTML = tripData.dailyActivities.map(day => `
        <div class="activity-day">
            <div class="day-header">
                <div>
                    <input type="text" value="${day.day}" 
                           style="background: transparent; border: none; color: white; font-size: 1.2em; font-weight: bold; width: 150px;"
                           onchange="updateDay(${day.id}, 'day', this.value)">
                    <input type="date" value="${day.date}" 
                           style="background: transparent; border: none; color: white; margin-left: 10px;"
                           onchange="updateDay(${day.id}, 'date', this.value)">
                </div>
                <button class="btn btn-danger" onclick="deleteDay(${day.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="activities-list">
                ${day.activities.map(activity => `
                    <div class="activity-item">
                        <div style="display: flex; gap: 10px; align-items: center; width: 100%;">
                            <input type="text" value="${activity.time}" 
                                   placeholder="Time"
                                   style="width: 100px; padding: 8px; border: 1px solid #ddd; border-radius: 4px;"
                                   onchange="updateActivity(${day.id}, ${activity.id}, 'time', this.value)">
                            <input type="text" value="${activity.description}" 
                                   placeholder="Activity description"
                                   style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px;"
                                   onchange="updateActivity(${day.id}, ${activity.id}, 'description', this.value)">
                            <button class="btn btn-danger" onclick="deleteActivity(${day.id}, ${activity.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-success mt-2" onclick="addActivity(${day.id})">
                <i class="fas fa-plus"></i> Add Activity
            </button>
        </div>
    `).join('');
}

function addItineraryDay() {
    const dayNumber = tripData.dailyActivities.length + 1;
    tripData.dailyActivities.push({
        id: Date.now(),
        day: `Day ${dayNumber}`,
        date: '',
        activities: []
    });
    saveData();
    renderDailyActivities();
}

function updateDay(id, field, value) {
    const day = tripData.dailyActivities.find(d => d.id === id);
    if (day) {
        day[field] = value;
        saveData();
    }
}

function deleteDay(id) {
    if (confirm('Delete this day?')) {
        tripData.dailyActivities = tripData.dailyActivities.filter(d => d.id !== id);
        saveData();
        renderDailyActivities();
    }
}

function addActivity(dayId) {
    const day = tripData.dailyActivities.find(d => d.id === dayId);
    if (day) {
        day.activities.push({
            id: Date.now(),
            time: '',
            description: ''
        });
        saveData();
        renderDailyActivities();
    }
}

function updateActivity(dayId, activityId, field, value) {
    const day = tripData.dailyActivities.find(d => d.id === dayId);
    if (day) {
        const activity = day.activities.find(a => a.id === activityId);
        if (activity) {
            activity[field] = value;
            saveData();
        }
    }
}

function deleteActivity(dayId, activityId) {
    const day = tripData.dailyActivities.find(d => d.id === dayId);
    if (day) {
        day.activities = day.activities.filter(a => a.id !== activityId);
        saveData();
        renderDailyActivities();
    }
}

// ============================================
// MUST-TRY FOOD & DRINKS
// ============================================
function renderFoodList() {
    const container = document.getElementById('foodList');
    const categoryColors = {
        0: { bg: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)', border: '#e74c3c' },
        1: { bg: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)', border: '#f39c12' },
        2: { bg: 'linear-gradient(135deg, #27ae60 0%, #229954 100%)', border: '#27ae60' },
        3: { bg: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)', border: '#3498db' },
        4: { bg: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)', border: '#9b59b6' }
    };
    
    container.innerHTML = tripData.foodList.map((category, index) => {
        const colors = categoryColors[index % 5];
        return `
        <div class="packing-category" style="border-left-color: ${colors.border};">
            <div class="category-header" style="background: ${colors.bg}; color: white;">
                <input type="text" value="${category.category}" 
                       style="background: transparent; border: none; font-weight: bold; font-size: 1.1em; width: 100%; max-width: 400px; color: white;"
                       onchange="updateFoodCategory(${category.id}, this.value)">
                <button class="btn btn-danger" onclick="deleteFoodCategory(${category.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="food-items-grid">
                ${category.items.map(item => `
                    <div class="food-card">
                        ${item.imageUrl ? `
                            <div class="food-card-image">
                                <img src="${item.imageUrl}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                            </div>
                        ` : ''}
                        <div class="food-card-content">
                            <h4 class="food-card-title">${item.name}</h4>
                            <p class="food-card-description">${item.description || ''}</p>
                            <button class="btn btn-danger btn-sm" onclick="deleteFoodItem(${category.id}, ${item.id})" style="margin-top: 10px;">
                                <i class="fas fa-trash"></i> Remove
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-success mt-2" onclick="addFoodItem(${category.id})">
                <i class="fas fa-plus"></i> Add Item
            </button>
        </div>
    `}).join('');
}

function addFoodCategory() {
    tripData.foodList.push({
        id: Date.now(),
        category: 'New Category',
        items: []
    });
    saveData();
    renderFoodList();
}

function updateFoodCategory(id, value) {
    const category = tripData.foodList.find(c => c.id === id);
    if (category) {
        category.category = value;
        saveData();
    }
}

function deleteFoodCategory(id) {
    if (confirm('Delete this category?')) {
        tripData.foodList = tripData.foodList.filter(c => c.id !== id);
        saveData();
        renderFoodList();
    }
}

function addFoodItem(categoryId) {
    const category = tripData.foodList.find(c => c.id === categoryId);
    if (category) {
        category.items.push({
            id: Date.now(),
            name: '',
            description: '',
            tried: false
        });
        saveData();
        renderFoodList();
    }
}

function updateFoodItem(categoryId, itemId, field, value) {
    const category = tripData.foodList.find(c => c.id === categoryId);
    if (category) {
        const item = category.items.find(i => i.id === itemId);
        if (item) {
            item[field] = value;
            saveData();
        }
    }
}

function toggleFoodItem(categoryId, itemId) {
    const category = tripData.foodList.find(c => c.id === categoryId);
    if (category) {
        const item = category.items.find(i => i.id === itemId);
        if (item) {
            item.tried = !item.tried;
            saveData();
            renderFoodList();
        }
    }
}

function deleteFoodItem(categoryId, itemId) {
    const category = tripData.foodList.find(c => c.id === categoryId);
    if (category) {
        category.items = category.items.filter(i => i.id !== itemId);
        saveData();
        renderFoodList();
    }
}

// ============================================
// PACKING LIST
// ============================================
function renderPackingList() {
    const container = document.getElementById('packingList');
    const travelers = tripData.travelers || ['Max', 'Emily', 'Brianna', 'Papa'];
    
    container.innerHTML = tripData.packingList.map(category => `
        <div class="packing-category">
            <div class="category-header">
                <input type="text" value="${category.category}" 
                       style="background: transparent; border: none; font-weight: bold; font-size: 1.1em; width: 200px;"
                       onchange="updatePackingCategory(${category.id}, this.value)">
                <button class="btn btn-danger" onclick="deletePackingCategory(${category.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="packing-table">
                <div class="packing-table-header">
                    <div class="packing-item-col">Item</div>
                    ${travelers.map(traveler => `<div class="packing-person-col">${traveler}</div>`).join('')}
                    <div class="packing-action-col"></div>
                </div>
                ${category.items.map(item => {
                    const packedBy = item.packedBy || {};
                    const allPacked = travelers.every(t => packedBy[t]);
                    return `
                    <div class="packing-table-row ${allPacked ? 'all-packed' : ''}">
                        <div class="packing-item-col">
                            <input type="text" value="${item.name}" 
                                   onchange="updatePackingItem(${category.id}, ${item.id}, this.value)"
                                   class="packing-item-input">
                        </div>
                        ${travelers.map(traveler => `
                            <div class="packing-person-col">
                                <input type="checkbox" ${packedBy[traveler] ? 'checked' : ''} 
                                       onchange="togglePackingItemPerson(${category.id}, ${item.id}, '${traveler}')"
                                       class="packing-checkbox">
                            </div>
                        `).join('')}
                        <div class="packing-action-col">
                            <button class="btn btn-danger btn-sm" onclick="deletePackingItem(${category.id}, ${item.id})">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `}).join('')}
            </div>
            <button class="btn btn-success mt-2" onclick="addPackingItem(${category.id})">
                <i class="fas fa-plus"></i> Add Item
            </button>
        </div>
    `).join('');
}

function addPackingCategory() {
    tripData.packingList.push({
        id: Date.now(),
        category: 'New Category',
        items: []
    });
    saveData();
    renderPackingList();
}

function updatePackingCategory(id, value) {
    const category = tripData.packingList.find(c => c.id === id);
    if (category) {
        category.category = value;
        saveData();
    }
}

function deletePackingCategory(id) {
    if (confirm('Delete this category?')) {
        tripData.packingList = tripData.packingList.filter(c => c.id !== id);
        saveData();
        renderPackingList();
    }
}

function addPackingItem(categoryId) {
    const category = tripData.packingList.find(c => c.id === categoryId);
    if (category) {
        category.items.push({
            id: Date.now(),
            name: '',
            packed: false
        });
        saveData();
        renderPackingList();
    }
}

function updatePackingItem(categoryId, itemId, value) {
    const category = tripData.packingList.find(c => c.id === categoryId);
    if (category) {
        const item = category.items.find(i => i.id === itemId);
        if (item) {
            item.name = value;
            saveData();
        }
    }
}

function togglePackingItemPerson(categoryId, itemId, traveler) {
    const category = tripData.packingList.find(c => c.id === categoryId);
    if (category) {
        const item = category.items.find(i => i.id === itemId);
        if (item) {
            if (!item.packedBy) item.packedBy = {};
            item.packedBy[traveler] = !item.packedBy[traveler];
            saveData();
            renderPackingList();
        }
    }
}

function togglePackingItem(categoryId, itemId) {
    const category = tripData.packingList.find(c => c.id === categoryId);
    if (category) {
        const item = category.items.find(i => i.id === itemId);
        if (item) {
            item.packed = !item.packed;
            saveData();
            renderPackingList();
        }
    }
}

function deletePackingItem(categoryId, itemId) {
    const category = tripData.packingList.find(c => c.id === categoryId);
    if (category) {
        category.items = category.items.filter(i => i.id !== itemId);
        saveData();
        renderPackingList();
    }
}

// ============================================
// TO-DO LIST
// ============================================
function renderTodoList() {
    const container = document.getElementById('todoList');
    const travelers = tripData.travelers || ['Max', 'Emily', 'Brianna', 'Papa'];
    
    container.innerHTML = `
        <div class="todo-table">
            <div class="todo-table-header">
                <div class="todo-task-col">Task</div>
                <div class="todo-date-col">Due Date</div>
                ${travelers.map(traveler => `<div class="todo-person-col">${traveler}</div>`).join('')}
                <div class="todo-action-col"></div>
            </div>
            ${tripData.todoList.map(todo => {
                const completedBy = todo.completedBy || {};
                const allCompleted = travelers.every(t => completedBy[t]);
                return `
                <div class="todo-table-row ${allCompleted ? 'all-completed' : ''}">
                    <div class="todo-task-col">
                        <input type="text" value="${todo.task}" placeholder="Task description"
                               onchange="updateTodo(${todo.id}, 'task', this.value)"
                               class="todo-task-input">
                    </div>
                    <div class="todo-date-col">
                        <input type="date" value="${todo.dueDate}" 
                               onchange="updateTodo(${todo.id}, 'dueDate', this.value)"
                               class="todo-date-input">
                    </div>
                    ${travelers.map(traveler => `
                        <div class="todo-person-col">
                            <input type="checkbox" ${completedBy[traveler] ? 'checked' : ''} 
                                   onchange="toggleTodoPerson(${todo.id}, '${traveler}')"
                                   class="todo-checkbox">
                        </div>
                    `).join('')}
                    <div class="todo-action-col">
                        <button class="btn btn-danger btn-sm" onclick="deleteTodo(${todo.id})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `}).join('')}
        </div>
    `;
}

function addTodoItem() {
    tripData.todoList.push({
        id: Date.now(),
        task: '',
        completed: false,
        dueDate: ''
    });
    saveData();
    renderTodoList();
}

function updateTodo(id, field, value) {
    const todo = tripData.todoList.find(t => t.id === id);
    if (todo) {
        todo[field] = value;
        saveData();
    }
}

function toggleTodoPerson(id, traveler) {
    const todo = tripData.todoList.find(t => t.id === id);
    if (todo) {
        if (!todo.completedBy) todo.completedBy = {};
        todo.completedBy[traveler] = !todo.completedBy[traveler];
        saveData();
        renderTodoList();
    }
}

function toggleTodo(id) {
    const todo = tripData.todoList.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveData();
        renderTodoList();
    }
}

function deleteTodo(id) {
    if (confirm('Delete this task?')) {
        tripData.todoList = tripData.todoList.filter(t => t.id !== id);
        saveData();
        renderTodoList();
    }
}

// ============================================
// COST BREAKDOWN
// ============================================
function renderCosts() {
    const container = document.getElementById('costsList');
    container.innerHTML = tripData.costs.map(cost => `
        <div class="cost-item">
            <div class="item-header">
                <span class="item-title">${cost.description || 'New Expense'}</span>
                <div class="item-actions">
                    <button class="btn btn-danger" onclick="deleteCost(${cost.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            <div class="cost-grid">
                <div class="item-field">
                    <label>Category</label>
                    <select onchange="updateCost(${cost.id}, 'category', this.value)">
                        <option ${cost.category === 'Flights' ? 'selected' : ''}>Flights</option>
                        <option ${cost.category === 'Accommodation' ? 'selected' : ''}>Accommodation</option>
                        <option ${cost.category === 'Transportation' ? 'selected' : ''}>Transportation</option>
                        <option ${cost.category === 'Food' ? 'selected' : ''}>Food</option>
                        <option ${cost.category === 'Activities' ? 'selected' : ''}>Activities</option>
                        <option ${cost.category === 'Shopping' ? 'selected' : ''}>Shopping</option>
                        <option ${cost.category === 'Other' ? 'selected' : ''}>Other</option>
                    </select>
                </div>
                <div class="item-field">
                    <label>Amount ($)</label>
                    <input type="number" value="${cost.amount}" step="0.01"
                           onchange="updateCost(${cost.id}, 'amount', parseFloat(this.value))">
                </div>
                <div class="item-field">
                    <label>Split Type</label>
                    <select onchange="updateCost(${cost.id}, 'split', this.value)">
                        <option ${cost.split === 'per person' ? 'selected' : ''}>per person</option>
                        <option ${cost.split === 'total' ? 'selected' : ''}>total</option>
                    </select>
                </div>
            </div>
            <div class="item-field">
                <label>Description</label>
                <input type="text" value="${cost.description}" 
                       onchange="updateCost(${cost.id}, 'description', this.value)">
            </div>
        </div>
    `).join('');
}

function addCostItem() {
    tripData.costs.push({
        id: Date.now(),
        category: 'Other',
        description: '',
        amount: 0,
        split: 'per person'
    });
    saveData();
    renderCosts();
}

function updateCost(id, field, value) {
    const cost = tripData.costs.find(c => c.id === id);
    if (cost) {
        cost[field] = value;
        saveData();
        updateCostBreakdown();
        renderCosts();
    }
}

function deleteCost(id) {
    if (confirm('Delete this expense?')) {
        tripData.costs = tripData.costs.filter(c => c.id !== id);
        saveData();
        updateCostBreakdown();
        renderCosts();
    }
}

function updateCostBreakdown() {
    let total = 0;
    tripData.costs.forEach(cost => {
        if (cost.split === 'per person') {
            total += cost.amount * tripData.participants;
        } else {
            total += cost.amount;
        }
    });
    
    const perPerson = total / tripData.participants;
    
    document.getElementById('totalCost').textContent = `$${total.toFixed(2)}`;
    document.getElementById('costPerPerson').textContent = `$${perPerson.toFixed(2)}`;
}

// ============================================
// INITIALIZE SAMPLE DATA
// ============================================
function initializeSampleData() {
    if (tripData.flights.length === 0 && tripData.hotels.length === 0) {
        tripData.flights = [
            {
                id: Date.now(),
                airline: 'United Airlines',
                flightNumber: 'UA123',
                from: 'JFK',
                to: 'BKK',
                date: '2026-05-01',
                time: '10:30 AM',
                arrivalDate: '2026-05-02',
                arrivalTime: '2:30 PM',
                notes: ''
            }
        ];
        
        tripData.hotels = [
            {
                id: Date.now() + 1,
                name: 'Bangkok Grand Hotel',
                location: 'Bangkok, Thailand',
                checkIn: '2026-05-01',
                checkOut: '2026-05-05',
                confirmationNumber: '',
                notes: ''
            }
        ];
        
        tripData.dailyActivities = [
            {
                id: Date.now(),
                day: 'Day 1',
                date: '2026-05-01',
                activities: [
                    { id: Date.now(), time: '2:00 PM', description: 'Arrive at hotel and check-in' }
                ]
            }
        ];
        
        tripData.packingList = [
            {
                id: Date.now(),
                category: 'Essentials',
                items: [
                    { id: Date.now(), name: 'Passport', packed: false },
                    { id: Date.now() + 1, name: 'Travel insurance documents', packed: false },
                    { id: Date.now() + 2, name: 'Phone charger', packed: false }
                ]
            }
        ];
        
        tripData.todoList = [
            { id: Date.now(), task: 'Book flights', completed: false, dueDate: '2026-04-01' },
            { id: Date.now() + 1, task: 'Apply for visa (if needed)', completed: false, dueDate: '2026-04-15' },
            { id: Date.now() + 2, task: 'Book hotels', completed: false, dueDate: '2026-04-10' }
        ];
        
        tripData.costs = [
            { id: Date.now(), category: 'Flights', description: 'Round-trip tickets', amount: 1200, split: 'per person' },
            { id: Date.now() + 1, category: 'Accommodation', description: 'Hotels (10 nights)', amount: 800, split: 'per person' }
        ];
        
        // Initialize Thai food recommendations with images
        tripData.foodList = [
            {
                id: Date.now(),
                category: '🍜 Street Food Classics',
                items: [
                    { id: Date.now(), name: 'Pad Thai', description: 'Stir-fried rice noodles with shrimp/chicken, peanuts & lime', imageUrl: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&q=80', tried: false },
                    { id: Date.now() + 1, name: 'Som Tam', description: 'Spicy green papaya salad - absolutely essential!', imageUrl: 'https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=800&q=80', tried: false },
                    { id: Date.now() + 2, name: 'Mango Sticky Rice', description: 'Sweet sticky rice with fresh mango & coconut cream', imageUrl: 'https://images.unsplash.com/photo-1596040033229-a0b3b83027a1?w=800&q=80', tried: false },
                    { id: Date.now() + 3, name: 'Satay', description: 'Grilled meat skewers with peanut sauce', imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80', tried: false }
                ]
            },
            {
                id: Date.now() + 100,
                category: '🍛 Curries & Soups',
                items: [
                    { id: Date.now() + 10, name: 'Massaman Curry', description: 'Rich, mild curry with potatoes & peanuts', imageUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800&q=80', tried: false },
                    { id: Date.now() + 11, name: 'Tom Yum Soup', description: 'Hot & sour soup with shrimp - iconic flavor!', imageUrl: 'https://images.unsplash.com/photo-1594698681877-dc5bf1d7f9d7?w=800&q=80', tried: false },
                    { id: Date.now() + 12, name: 'Green Curry', description: 'Spicy green curry with coconut milk', imageUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800&q=80', tried: false },
                    { id: Date.now() + 13, name: 'Tom Kha Gai', description: 'Coconut chicken soup with galangal', imageUrl: 'https://images.unsplash.com/photo-1569562211093-4ed0d0758f12?w=800&q=80', tried: false }
                ]
            },
            {
                id: Date.now() + 200,
                category: '🍚 Rice & Noodle Dishes',
                items: [
                    { id: Date.now() + 20, name: 'Khao Pad', description: 'Thai fried rice with egg & vegetables', imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&q=80', tried: false },
                    { id: Date.now() + 21, name: 'Pad See Ew', description: 'Wide noodles stir-fried with soy sauce', imageUrl: 'https://images.unsplash.com/photo-1600877925329-371c83ebe9be?w=800&q=80', tried: false },
                    { id: Date.now() + 22, name: 'Pad Krapow', description: 'Basil stir-fry with minced meat over rice', imageUrl: 'https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=800&q=80', tried: false },
                    { id: Date.now() + 23, name: 'Boat Noodles', description: 'Rich, aromatic noodle soup', imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80', tried: false }
                ]
            },
            {
                id: Date.now() + 300,
                category: '🍹 Drinks & Beverages',
                items: [
                    { id: Date.now() + 30, name: 'Thai Iced Tea', description: 'Sweet orange tea with condensed milk', imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80', tried: false },
                    { id: Date.now() + 31, name: 'Fresh Coconut Water', description: 'Straight from the coconut!', imageUrl: 'https://images.unsplash.com/photo-1485963631004-f2f00b1d6606?w=800&q=80', tried: false },
                    { id: Date.now() + 32, name: 'Singha Beer', description: 'Classic Thai lager', imageUrl: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800&q=80', tried: false },
                    { id: Date.now() + 33, name: 'Nam Manao', description: 'Thai lime juice - refreshing & tangy', imageUrl: 'https://images.unsplash.com/photo-1597306684026-06c549f7d0c0?w=800&q=80', tried: false }
                ]
            },
            {
                id: Date.now() + 400,
                category: '🥟 Snacks & Appetizers',
                items: [
                    { id: Date.now() + 40, name: 'Spring Rolls', description: 'Fresh or fried rolls with veggies', imageUrl: 'https://images.unsplash.com/photo-1620790572065-2bb826f5d00e?w=800&q=80', tried: false },
                    { id: Date.now() + 41, name: 'Chicken Wings', description: 'Thai-style fried wings with sweet chili sauce', imageUrl: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=800&q=80', tried: false },
                    { id: Date.now() + 42, name: 'Fish Cakes', description: 'Tod Mun Pla - spicy fish patties', imageUrl: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=800&q=80', tried: false },
                    { id: Date.now() + 43, name: 'Roti', description: 'Sweet or savory flatbread pancake', imageUrl: 'https://images.unsplash.com/photo-1575468130797-de92aa0d6ada?w=800&q=80', tried: false }
                ]
            }
        ];
    }
}

/*
============================================
FIREBASE SETUP INSTRUCTIONS
============================================

1. Go to https://console.firebase.google.com/
2. Click "Add project" or select existing project
3. Create a new project (name it whatever you want)
4. Click "Continue" through the prompts
5. On the project dashboard, click the "</>" (Web) icon
6. Register your app with a nickname (e.g., "Thailand Trip")
7. Copy the firebaseConfig object that appears
8. Replace the firebaseConfig at the top of this file with your config
9. In Firebase Console, go to "Build" > "Realtime Database"
10. Click "Create Database"
11. Choose a location (closest to you)
12. Start in TEST MODE (for now - you can secure it later)
13. Click "Enable"

Your site will now save data to Firebase instead of localStorage!
Everyone visiting your website will see the same data.

IMPORTANT SECURITY NOTE:
- Test mode allows anyone to read/write to your database
- For production, set up security rules in Firebase Console
- Recommended rule for your use case:
  {
    "rules": {
      ".read": true,
      ".write": "auth != null || root.child('admin_password').val() == 'thailand2026'"
    }
  }

This allows everyone to READ but only authenticated users (or password holders) can WRITE.
*/
