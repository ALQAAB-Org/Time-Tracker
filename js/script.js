 // Time Tracker Application - Main Script
        document.addEventListener('DOMContentLoaded', function() {
            // ========== APP STATE & CONFIGURATION ==========
            const APP_NAME = 'Time Tracker';
            const DB_NAME = 'time_tracker_db';
            const DB_VERSION = 1;
            
            let db = null;
            let activeTimer = null;
            let activeStopwatch = null;
            let currentTab = 'dashboard';
            
            // Timer state
            const timerState = {
                isRunning: false,
                isPaused: false,
                totalSeconds: 25 * 60, // 25 minutes default
                remainingSeconds: 25 * 60,
                startTime: null,
                endTime: null,
                goalId: null,
                intervalId: null
            };
            
            // Stopwatch state
            const stopwatchState = {
                isRunning: false,
                isPaused: false,
                elapsedSeconds: 0,
                startTime: null,
                laps: [],
                goalId: null,
                intervalId: null
            };
            
            // ========== DOM ELEMENTS ==========
            // Dashboard elements
            const currentTimeEl = document.getElementById('currentTime');
            const currentDateEl = document.getElementById('currentDate');
            const dashboardTotalTimeEl = document.getElementById('dashboardTotalTime');
            const totalTimeTodayEl = document.getElementById('totalTimeToday');
            const activeSessionStatusEl = document.getElementById('activeSessionStatus');
            const goalsProgressContainerEl = document.getElementById('goalsProgressContainer');
            const noGoalsMessageEl = document.getElementById('noGoalsMessage');
            const todaySessionsEl = document.getElementById('todaySessions');
            const weekSessionsEl = document.getElementById('weekSessions');
            const completedGoalsEl = document.getElementById('completedGoals');
            const incompleteGoalsEl = document.getElementById('incompleteGoals');
            const recentSessionsTableEl = document.getElementById('recentSessionsTable');
            const viewAllHistoryBtn = document.getElementById('viewAllHistory');
            
            // Timer elements
            const timerDisplayEl = document.getElementById('timerDisplay');
            const timerStartBtn = document.getElementById('timerStart');
            const timerPauseBtn = document.getElementById('timerPause');
            const timerResetBtn = document.getElementById('timerReset');
            const timerMinutesEl = document.getElementById('timerMinutes');
            const timerSecondsEl = document.getElementById('timerSeconds');
            const timerGoalSelectEl = document.getElementById('timerGoalSelect');
            const timerStateEl = document.getElementById('timerState');
            const timerEndTimeEl = document.getElementById('timerEndTime');
            const timerLinkedGoalEl = document.getElementById('timerLinkedGoal');
            const progressRingEl = document.querySelector('.progress-ring');
            
            // Stopwatch elements
            const stopwatchDisplayEl = document.getElementById('stopwatchDisplay');
            const stopwatchStartBtn = document.getElementById('stopwatchStart');
            const stopwatchPauseBtn = document.getElementById('stopwatchPause');
            const stopwatchLapBtn = document.getElementById('stopwatchLap');
            const stopwatchStopBtn = document.getElementById('stopwatchStop');
            const stopwatchResetBtn = document.getElementById('stopwatchReset');
            const stopwatchGoalSelectEl = document.getElementById('stopwatchGoalSelect');
            const stopwatchNotesEl = document.getElementById('stopwatchNotes');
            const saveStopwatchSessionBtn = document.getElementById('saveStopwatchSession');
            const lapsTableEl = document.getElementById('lapsTable');
            
            // Goals elements
            const addGoalFormEl = document.getElementById('addGoalForm');
            const goalNameEl = document.getElementById('goalName');
            const goalTargetEl = document.getElementById('goalTarget');
            const goalsListEl = document.getElementById('goalsList');
            
            // History elements
            const dateFilterEl = document.getElementById('dateFilter');
            const typeFilterEl = document.getElementById('typeFilter');
            const goalFilterEl = document.getElementById('goalFilter');
            const historyTableEl = document.getElementById('historyTable');
            const filteredSessionsEl = document.getElementById('filteredSessions');
            const filteredTotalTimeEl = document.getElementById('filteredTotalTime');
            const filteredAvgTimeEl = document.getElementById('filteredAvgTime');
            const clearAllHistoryBtn = document.getElementById('clearAllHistory');
            
            // Modal elements
            const notificationToastEl = document.getElementById('notificationToast');
            const notificationMessageEl = document.getElementById('notificationMessage');
            const timerCompleteModalEl = document.getElementById('timerCompleteModal');
            const timerCompleteMessageEl = document.getElementById('timerCompleteMessage');
            const closeTimerModalBtn = document.getElementById('closeTimerModal');
            const confirmModalEl = document.getElementById('confirmModal');
            const confirmModalTitleEl = document.getElementById('confirmModalTitle');
            const confirmModalMessageEl = document.getElementById('confirmModalMessage');
            const confirmModalCancelBtn = document.getElementById('confirmModalCancel');
            const confirmModalConfirmBtn = document.getElementById('confirmModalConfirm');
            
            // Theme toggle
            const themeToggleBtn = document.getElementById('themeToggle');
            const themeIconEl = document.getElementById('themeIcon');
            
            // Tab navigation
            const tabButtons = document.querySelectorAll('.tab-btn');
            
            // ========== UTILITY FUNCTIONS ==========
            // Format seconds to HH:MM:SS
            function formatTime(seconds) {
                const hrs = Math.floor(seconds / 3600);
                const mins = Math.floor((seconds % 3600) / 60);
                const secs = seconds % 60;
                
                return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            }
            
            // Format date to YYYY-MM-DD
            function formatDate(date) {
                const year = date.getFullYear();
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                const day = date.getDate().toString().padStart(2, '0');
                return `${year}-${month}-${day}`;
            }
            
            // Format date for display
            function formatDateDisplay(dateString) {
                const date = new Date(dateString);
                const options = { month: 'short', day: 'numeric', year: 'numeric' };
                return date.toLocaleDateString('en-US', options);
            }
            
            // Show notification toast
            function showNotification(message, isError = false) {
                notificationMessageEl.textContent = message;
                notificationToastEl.classList.remove('translate-x-full');
                notificationToastEl.classList.remove('bg-green-500', 'bg-red-500');
                notificationToastEl.classList.add(isError ? 'bg-red-500' : 'bg-green-500');
                
                setTimeout(() => {
                    notificationToastEl.classList.add('translate-x-full');
                }, 3000);
            }

            // Play a short notification tune using Web Audio API
            function playNotificationSound() {
                try {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    const ctx = new AudioCtx();
                    const now = ctx.currentTime;

                    const tones = [
                        { freq: 880, dur: 0.12 },
                        { freq: 660, dur: 0.12 },
                        { freq: 880, dur: 0.18 }
                    ];

                    let offset = 0;
                    tones.forEach(t => {
                        const o = ctx.createOscillator();
                        const g = ctx.createGain();
                        o.type = 'sine';
                        o.frequency.value = t.freq;

                        g.gain.setValueAtTime(0.0001, now + offset);
                        g.gain.exponentialRampToValueAtTime(0.2, now + offset + 0.01);
                        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + t.dur);

                        o.connect(g);
                        g.connect(ctx.destination);

                        o.start(now + offset);
                        o.stop(now + offset + t.dur + 0.02);

                        offset += t.dur + 0.05;
                    });

                    // Close the audio context after playback
                    setTimeout(() => {
                        try { ctx.close(); } catch (e) { /* ignore */ }
                    }, (offset + 0.2) * 1000);
                } catch (e) {
                    console.warn('Audio not supported or blocked by browser:', e);
                }
            }
            
            // Update current time and date
            function updateCurrentTime() {
                const now = new Date();
                currentTimeEl.textContent = now.toLocaleTimeString('en-US', { hour12: false });
                currentDateEl.textContent = now.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                });
            }
            
            // ========== INDEXEDDB FUNCTIONS ==========
            // Initialize IndexedDB
            function initDB() {
                return new Promise((resolve, reject) => {
                    const request = indexedDB.open(DB_NAME, DB_VERSION);
                    
                    request.onerror = (event) => {
                        console.error('IndexedDB error:', event.target.error);
                        reject(event.target.error);
                    };
                    
                    request.onsuccess = (event) => {
                        db = event.target.result;
                        console.log('IndexedDB initialized successfully');
                        resolve(db);
                        
                        // Load data from IndexedDB
                        loadGoals();
                        loadSessions();
                        checkForActiveSessions();
                        updateDashboardStats();
                    };
                    
                    request.onupgradeneeded = (event) => {
                        db = event.target.result;
                        
                        // Create object stores if they don't exist
                        if (!db.objectStoreNames.contains('sessions')) {
                            const sessionsStore = db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
                            sessionsStore.createIndex('date', 'date', { unique: false });
                            sessionsStore.createIndex('goalId', 'goalId', { unique: false });
                            sessionsStore.createIndex('type', 'type', { unique: false });
                        }
                        
                        if (!db.objectStoreNames.contains('goals')) {
                            const goalsStore = db.createObjectStore('goals', { keyPath: 'id', autoIncrement: true });
                            goalsStore.createIndex('name', 'name', { unique: true });
                        }
                        
                        if (!db.objectStoreNames.contains('dailySummary')) {
                            const dailySummaryStore = db.createObjectStore('dailySummary', { keyPath: 'id' });
                            dailySummaryStore.createIndex('date', 'date', { unique: false });
                            dailySummaryStore.createIndex('goalId', 'goalId', { unique: false });
                        }
                        
                        console.log('IndexedDB schema created');
                    };
                });
            }
            
            // Save session to IndexedDB
            function saveSession(session) {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    const transaction = db.transaction(['sessions'], 'readwrite');
                    const store = transaction.objectStore('sessions');
                    
                    // Add date field if not present
                    if (!session.date) {
                        session.date = formatDate(new Date());
                    }
                    
                    const request = store.add(session);
                    
                    request.onsuccess = () => {
                        console.log('Session saved with ID:', request.result);
                        resolve(request.result);
                        
                        // Update dashboard and history
                        updateDashboardStats();
                        loadSessions();
                        
                        // Update daily summary for goal if linked
                        if (session.goalId) {
                            updateDailySummary(session.goalId, session.date, session.durationSeconds);
                        }
                    };
                    
                    request.onerror = (event) => {
                        console.error('Error saving session:', event.target.error);
                        reject(event.target.error);
                    };
                });
            }
            
            // Load sessions from IndexedDB
            function loadSessions(filter = {}) {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    const transaction = db.transaction(['sessions'], 'readonly');
                    const store = transaction.objectStore('sessions');
                    const request = store.getAll();
                    
                    request.onsuccess = () => {
                        let sessions = request.result;
                        
                        // Apply filters
                        if (filter.dateRange) {
                            const today = new Date();
                            const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                            const startOfWeek = new Date(today);
                            startOfWeek.setDate(today.getDate() - today.getDay());
                            
                            switch(filter.dateRange) {
                                case 'today':
                                    sessions = sessions.filter(s => {
                                        const sessionDate = new Date(s.startTime);
                                        return sessionDate >= startOfToday;
                                    });
                                    break;
                                case 'thisWeek':
                                    sessions = sessions.filter(s => {
                                        const sessionDate = new Date(s.startTime);
                                        return sessionDate >= startOfWeek;
                                    });
                                    break;
                                // Add more date filters as needed
                            }
                        }
                        
                        if (filter.type && filter.type !== 'all') {
                            sessions = sessions.filter(s => s.type === filter.type);
                        }
                        
                        if (filter.goalId && filter.goalId !== 'all') {
                            if (filter.goalId === 'none') {
                                sessions = sessions.filter(s => !s.goalId);
                            } else {
                                sessions = sessions.filter(s => s.goalId == filter.goalId);
                            }
                        }
                        
                        resolve(sessions);
                        
                        // Update UI with filtered sessions
                        updateHistoryTable(sessions);
                        updateRecentSessionsTable(sessions.slice(0, 5)); // Show only 5 most recent
                    };
                    
                    request.onerror = (event) => {
                        console.error('Error loading sessions:', event.target.error);
                        reject(event.target.error);
                    };
                });
            }
            
            // Delete session from IndexedDB
            function deleteSession(sessionId) {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    const transaction = db.transaction(['sessions'], 'readwrite');
                    const store = transaction.objectStore('sessions');
                    const request = store.delete(sessionId);
                    
                    request.onsuccess = () => {
                        console.log('Session deleted:', sessionId);
                        resolve();
                        
                        // Update dashboard and history
                        updateDashboardStats();
                        loadSessions();
                    };
                    
                    request.onerror = (event) => {
                        console.error('Error deleting session:', event.target.error);
                        reject(event.target.error);
                    };
                });
            }
            
            // Save goal to IndexedDB
            function saveGoal(goal) {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    const transaction = db.transaction(['goals'], 'readwrite');
                    const store = transaction.objectStore('goals');
                    
                    // Add createdAt field if not present
                    if (!goal.createdAt) {
                        goal.createdAt = new Date().toISOString();
                    }
                    
                    const request = store.add(goal);
                    
                    request.onsuccess = () => {
                        console.log('Goal saved with ID:', request.result);
                        resolve(request.result);
                        
                        // Update UI
                        loadGoals();
                        updateGoalSelects();
                    };
                    
                    request.onerror = (event) => {
                        // If it's a duplicate name error, show friendly message
                        if (event.target.error.name === 'ConstraintError') {
                            showNotification(`Goal "${goal.name}" already exists`, true);
                        } else {
                            console.error('Error saving goal:', event.target.error);
                            showNotification('Error saving goal', true);
                        }
                        reject(event.target.error);
                    };
                });
            }
            
            // Load goals from IndexedDB
            function loadGoals() {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    const transaction = db.transaction(['goals'], 'readonly');
                    const store = transaction.objectStore('goals');
                    const request = store.getAll();
                    
                    request.onsuccess = () => {
                        const goals = request.result;
                        resolve(goals);
                        
                        // Update UI
                        updateGoalsList(goals);
                        updateGoalsProgress(goals);
                    };
                    
                    request.onerror = (event) => {
                        console.error('Error loading goals:', event.target.error);
                        reject(event.target.error);
                    };
                });
            }
            
            // Delete goal from IndexedDB
            function deleteGoal(goalId) {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    const transaction = db.transaction(['goals'], 'readwrite');
                    const store = transaction.objectStore('goals');
                    const request = store.delete(goalId);
                    
                    request.onsuccess = () => {
                        console.log('Goal deleted:', goalId);
                        resolve();
                        
                        // Update UI
                        loadGoals();
                        updateGoalSelects();
                    };
                    
                    request.onerror = (event) => {
                        console.error('Error deleting goal:', event.target.error);
                        reject(event.target.error);
                    };
                });
            }
            
            // Update daily summary for a goal
            function updateDailySummary(goalId, date, durationSeconds) {
                return new Promise((resolve, reject) => {
                    if (!db) {
                        reject('Database not initialized');
                        return;
                    }
                    
                    // First, get the goal to know the target
                    const goalTransaction = db.transaction(['goals'], 'readonly');
                    const goalStore = goalTransaction.objectStore('goals');
                    const getGoalRequest = goalStore.get(goalId);
                    
                    getGoalRequest.onsuccess = () => {
                        const goal = getGoalRequest.result;
                        if (!goal) {
                            reject('Goal not found');
                            return;
                        }
                        
                        const targetSeconds = goal.dailyTargetMinutes * 60;
                        const id = `${goalId}_${date}`;
                        
                        // Now get existing daily summary if any
                        const summaryTransaction = db.transaction(['dailySummary'], 'readwrite');
                        const summaryStore = summaryTransaction.objectStore('dailySummary');
                        const getSummaryRequest = summaryStore.get(id);
                        
                        getSummaryRequest.onsuccess = () => {
                            let summary = getSummaryRequest.result;
                            
                            if (summary) {
                                // Update existing summary
                                summary.totalSeconds += durationSeconds;
                                summary.isCompleted = summary.totalSeconds >= targetSeconds;
                            } else {
                                // Create new summary
                                summary = {
                                    id: id,
                                    date: date,
                                    goalId: goalId,
                                    totalSeconds: durationSeconds,
                                    targetSeconds: targetSeconds,
                                    isCompleted: durationSeconds >= targetSeconds
                                };
                            }
                            
                            // Save the summary
                            const putRequest = summaryStore.put(summary);
                            
                            putRequest.onsuccess = () => {
                                console.log('Daily summary updated for goal:', goalId);
                                resolve();
                                
                                // Update goals progress display
                                loadGoals();
                            };
                            
                            putRequest.onerror = (event) => {
                                console.error('Error updating daily summary:', event.target.error);
                                reject(event.target.error);
                            };
                        };
                        
                        getSummaryRequest.onerror = (event) => {
                            console.error('Error getting daily summary:', event.target.error);
                            reject(event.target.error);
                        };
                    };
                    
                    getGoalRequest.onerror = (event) => {
                        console.error('Error getting goal:', event.target.error);
                        reject(event.target.error);
                    };
                });
            }
            
            // ========== TIMER FUNCTIONS ==========
            // Update timer display
            function updateTimerDisplay() {
                const minutes = Math.floor(timerState.remainingSeconds / 60);
                const seconds = timerState.remainingSeconds % 60;
                timerDisplayEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                
                // Update progress ring
                if (progressRingEl) {
                    const circumference = 2 * Math.PI * 45;
                    const offset = circumference - (timerState.remainingSeconds / timerState.totalSeconds) * circumference;
                    progressRingEl.style.strokeDashoffset = offset;
                }
            }
            
            // Start timer
            function startTimer() {
                if (timerState.isRunning) return;
                
                // If timer was paused, resume from remaining time
                if (!timerState.isPaused) {
                    timerState.startTime = Date.now();
                    timerState.endTime = timerState.startTime + (timerState.remainingSeconds * 1000);
                }
                
                timerState.isRunning = true;
                timerState.isPaused = false;
                
                // Update UI
                timerStartBtn.disabled = true;
                timerPauseBtn.disabled = false;
                timerStateEl.textContent = 'Running';
                
                // Update end time display
                if (timerState.endTime) {
                    const endTime = new Date(timerState.endTime);
                    timerEndTimeEl.textContent = endTime.toLocaleTimeString('en-US', { hour12: false });
                }
                
                // Save active timer to localStorage for recovery
                saveActiveTimer();
                
                // Start the countdown
                timerState.intervalId = setInterval(() => {
                    const now = Date.now();
                    timerState.remainingSeconds = Math.max(0, Math.ceil((timerState.endTime - now) / 1000));
                    
                    updateTimerDisplay();
                    
                    // Check if timer is finished
                    if (timerState.remainingSeconds === 0) {
                        timerFinished();
                    }
                }, 100);
                
                // Update active session status
                updateActiveSessionStatus('timer');
            }
            
            // Pause timer
            function pauseTimer() {
                if (!timerState.isRunning) return;
                
                clearInterval(timerState.intervalId);
                timerState.isRunning = false;
                timerState.isPaused = true;
                
                // Update UI
                timerStartBtn.disabled = false;
                timerPauseBtn.disabled = true;
                timerStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Resume';
                timerStateEl.textContent = 'Paused';
                
                // Save active timer to localStorage
                saveActiveTimer();
            }
            
            // Reset timer
            function resetTimer() {
                clearInterval(timerState.intervalId);
                
                // Reset timer state
                timerState.isRunning = false;
                timerState.isPaused = false;
                timerState.remainingSeconds = timerState.totalSeconds;
                timerState.startTime = null;
                timerState.endTime = null;
                timerState.intervalId = null;
                
                // Update UI
                timerStartBtn.disabled = false;
                timerPauseBtn.disabled = true;
                timerStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Start';
                timerStateEl.textContent = 'Ready';
                timerEndTimeEl.textContent = '--:--:--';
                
                updateTimerDisplay();
                
                // Clear active timer from localStorage
                localStorage.removeItem('activeTimer');
                
                // Update active session status
                updateActiveSessionStatus();
            }
            
            // Timer finished
            function timerFinished() {
                clearInterval(timerState.intervalId);
                
                // Save the session
                const session = {
                    type: 'timer',
                    startTime: new Date(timerState.startTime).toISOString(),
                    endTime: new Date().toISOString(),
                    durationSeconds: timerState.totalSeconds,
                    goalId: timerState.goalId || null,
                    date: formatDate(new Date())
                };

                // Play notification sound (requires user gesture in some browsers)
                playNotificationSound();

                saveSession(session).then(() => {
                    showNotification(`Timer completed! Session saved.`);
                });
                
                // Show completion modal
                const minutes = Math.floor(timerState.totalSeconds / 60);
                timerCompleteMessageEl.textContent = `Your ${minutes}-minute timer has finished.`;
                timerCompleteModalEl.classList.remove('hidden');
                
                // Reset timer
                resetTimer();
            }
            
            // Save active timer to localStorage
            function saveActiveTimer() {
                const activeTimer = {
                    ...timerState,
                    // Don't save intervalId
                    intervalId: null
                };
                localStorage.setItem('activeTimer', JSON.stringify(activeTimer));
            }
            
            // Load active timer from localStorage
            function loadActiveTimer() {
                const savedTimer = localStorage.getItem('activeTimer');
                if (savedTimer) {
                    const parsedTimer = JSON.parse(savedTimer);
                    
                    // Restore timer state
                    Object.assign(timerState, parsedTimer);
                    
                    // Calculate remaining time based on current time
                    if (timerState.isRunning && timerState.endTime) {
                        const now = Date.now();
                        timerState.remainingSeconds = Math.max(0, Math.ceil((timerState.endTime - now) / 1000));
                        
                        // If timer should still be running
                        if (timerState.remainingSeconds > 0) {
                            // Restart the timer
                            startTimer();
                        } else {
                            // Timer finished while app was closed
                            timerFinished();
                        }
                    } else if (timerState.isPaused) {
                        // Timer was paused, just update display
                        updateTimerDisplay();
                        timerStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Resume';
                        timerStateEl.textContent = 'Paused';
                    } else {
                        // Timer was reset or not running
                        updateTimerDisplay();
                    }
                    
                    // Update linked goal display
                    if (timerState.goalId) {
                        updateLinkedGoalDisplay(timerState.goalId, 'timer');
                    }
                }
            }
            
            // ========== STOPWATCH FUNCTIONS ==========
            // Update stopwatch display
            function updateStopwatchDisplay() {
                stopwatchDisplayEl.textContent = formatTime(stopwatchState.elapsedSeconds);
            }
            
            // Start stopwatch
            function startStopwatch() {
                if (stopwatchState.isRunning) return;
                
                // If stopwatch was paused, resume from elapsed time
                if (!stopwatchState.isPaused) {
                    stopwatchState.startTime = Date.now() - (stopwatchState.elapsedSeconds * 1000);
                } else {
                    stopwatchState.startTime = Date.now() - (stopwatchState.elapsedSeconds * 1000);
                }
                
                stopwatchState.isRunning = true;
                stopwatchState.isPaused = false;
                
                // Update UI
                stopwatchStartBtn.disabled = true;
                stopwatchPauseBtn.disabled = false;
                stopwatchLapBtn.disabled = false;
                stopwatchStopBtn.disabled = false;
                saveStopwatchSessionBtn.disabled = true;
                
                // Start the interval
                stopwatchState.intervalId = setInterval(() => {
                    const now = Date.now();
                    stopwatchState.elapsedSeconds = Math.floor((now - stopwatchState.startTime) / 1000);
                    updateStopwatchDisplay();
                }, 100);
                
                // Save active stopwatch to localStorage
                saveActiveStopwatch();
                
                // Update active session status
                updateActiveSessionStatus('stopwatch');
            }
            
            // Pause stopwatch
            function pauseStopwatch() {
                if (!stopwatchState.isRunning) return;
                
                clearInterval(stopwatchState.intervalId);
                stopwatchState.isRunning = false;
                stopwatchState.isPaused = true;
                
                // Update UI
                stopwatchStartBtn.disabled = false;
                stopwatchPauseBtn.disabled = true;
                stopwatchStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Resume';
                saveStopwatchSessionBtn.disabled = false;
                
                // Save active stopwatch to localStorage
                saveActiveStopwatch();
            }
            
            // Add lap to stopwatch
            function addLap() {
                if (!stopwatchState.isRunning) return;
                
                const lapTime = stopwatchState.elapsedSeconds;
                const previousLapTime = stopwatchState.laps.length > 0 
                    ? stopwatchState.laps[stopwatchState.laps.length - 1].totalTime 
                    : 0;
                const lapDuration = lapTime - previousLapTime;
                
                stopwatchState.laps.push({
                    lapNumber: stopwatchState.laps.length + 1,
                    lapTime: lapDuration,
                    totalTime: lapTime
                });
                
                updateLapsTable();
            }
            
            // Stop stopwatch
            function stopStopwatch() {
                if (!stopwatchState.isRunning && !stopwatchState.isPaused) return;
                
                clearInterval(stopwatchState.intervalId);
                
                // Update UI
                stopwatchStartBtn.disabled = false;
                stopwatchPauseBtn.disabled = true;
                stopwatchLapBtn.disabled = true;
                stopwatchStopBtn.disabled = true;
                stopwatchStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Start';
                saveStopwatchSessionBtn.disabled = false;
                
                // Save active stopwatch to localStorage
                saveActiveStopwatch();
            }
            
            // Reset stopwatch
            function resetStopwatch() {
                clearInterval(stopwatchState.intervalId);
                
                // Reset stopwatch state
                stopwatchState.isRunning = false;
                stopwatchState.isPaused = false;
                stopwatchState.elapsedSeconds = 0;
                stopwatchState.startTime = null;
                stopwatchState.laps = [];
                stopwatchState.intervalId = null;
                
                // Update UI
                stopwatchStartBtn.disabled = false;
                stopwatchPauseBtn.disabled = true;
                stopwatchLapBtn.disabled = true;
                stopwatchStopBtn.disabled = true;
                stopwatchStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Start';
                saveStopwatchSessionBtn.disabled = true;
                stopwatchNotesEl.value = '';
                
                updateStopwatchDisplay();
                updateLapsTable();
                
                // Clear active stopwatch from localStorage
                localStorage.removeItem('activeStopwatch');
                
                // Update active session status
                updateActiveSessionStatus();
            }
            
            // Save stopwatch session
            function saveStopwatchSession() {
                if (stopwatchState.elapsedSeconds === 0) {
                    showNotification('Cannot save a session with zero duration', true);
                    return;
                }
                
                const session = {
                    type: 'stopwatch',
                    startTime: new Date(stopwatchState.startTime).toISOString(),
                    endTime: new Date().toISOString(),
                    durationSeconds: stopwatchState.elapsedSeconds,
                    goalId: stopwatchState.goalId || null,
                    notes: stopwatchNotesEl.value || null,
                    date: formatDate(new Date())
                };
                
                saveSession(session).then(() => {
                    showNotification('Stopwatch session saved successfully!');
                    resetStopwatch();
                }).catch(error => {
                    showNotification('Error saving session', true);
                    console.error(error);
                });
            }
            
            // Update laps table
            function updateLapsTable() {
                lapsTableEl.innerHTML = '';
                
                if (stopwatchState.laps.length === 0) {
                    lapsTableEl.innerHTML = `
                        <tr>
                            <td colspan="3" class="text-center py-4 text-gray-500 dark:text-gray-400">
                                No laps recorded yet
                            </td>
                        </tr>
                    `;
                    return;
                }
                
                stopwatchState.laps.forEach(lap => {
                    const row = document.createElement('tr');
                    row.className = 'border-b border-gray-200 dark:border-gray-700';
                    row.innerHTML = `
                        <td class="py-2 px-3 dark:text-white">${lap.lapNumber}</td>
                        <td class="py-2 px-3 dark:text-white">${formatTime(lap.lapTime)}</td>
                        <td class="py-2 px-3 dark:text-white">${formatTime(lap.totalTime)}</td>
                    `;
                    lapsTableEl.appendChild(row);
                });
            }
            
            // Save active stopwatch to localStorage
            function saveActiveStopwatch() {
                const activeStopwatch = {
                    ...stopwatchState,
                    // Don't save intervalId
                    intervalId: null
                };
                localStorage.setItem('activeStopwatch', JSON.stringify(activeStopwatch));
            }
            
            // Load active stopwatch from localStorage
            function loadActiveStopwatch() {
                const savedStopwatch = localStorage.getItem('activeStopwatch');
                if (savedStopwatch) {
                    const parsedStopwatch = JSON.parse(savedStopwatch);
                    
                    // Restore stopwatch state
                    Object.assign(stopwatchState, parsedStopwatch);
                    
                    // Calculate elapsed time based on current time
                    if (stopwatchState.isRunning && stopwatchState.startTime) {
                        const now = Date.now();
                        stopwatchState.elapsedSeconds = Math.floor((now - stopwatchState.startTime) / 1000);
                        
                        // Restart the stopwatch
                        startStopwatch();
                    } else if (stopwatchState.isPaused) {
                        // Stopwatch was paused, just update display
                        updateStopwatchDisplay();
                        updateLapsTable();
                        stopwatchStartBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Resume';
                        saveStopwatchSessionBtn.disabled = false;
                    } else {
                        // Stopwatch was reset or not running
                        updateStopwatchDisplay();
                        updateLapsTable();
                    }
                    
                    // Update linked goal display
                    if (stopwatchState.goalId) {
                        updateLinkedGoalDisplay(stopwatchState.goalId, 'stopwatch');
                    }
                }
            }
            
            // ========== UI UPDATE FUNCTIONS ==========
            // Update active session status display
            function updateActiveSessionStatus(type = null) {
                if (type === 'timer' && timerState.isRunning) {
                    activeSessionStatusEl.innerHTML = `
                        <div class="flex items-center">
                            <i class="fas fa-hourglass-half text-blue-500 text-xl mr-3"></i>
                            <div>
                                <div class="font-semibold dark:text-white">Timer Running</div>
                                <div class="text-sm text-gray-600 dark:text-gray-300">
                                    ${timerDisplayEl.textContent} remaining • Ends at ${timerEndTimeEl.textContent}
                                </div>
                            </div>
                        </div>
                    `;
                    activeSessionStatusEl.classList.remove('hidden');
                } else if (type === 'stopwatch' && stopwatchState.isRunning) {
                    activeSessionStatusEl.innerHTML = `
                        <div class="flex items-center">
                            <i class="fas fa-stopwatch text-green-500 text-xl mr-3"></i>
                            <div>
                                <div class="font-semibold dark:text-white">Stopwatch Running</div>
                                <div class="text-sm text-gray-600 dark:text-gray-300">
                                    ${stopwatchDisplayEl.textContent} elapsed
                                </div>
                            </div>
                        </div>
                    `;
                    activeSessionStatusEl.classList.remove('hidden');
                } else {
                    activeSessionStatusEl.innerHTML = `
                        <div class="flex items-center">
                            <i class="fas fa-play-circle text-gray-400 text-xl mr-3"></i>
                            <div>
                                <div class="font-semibold dark:text-white">No active session</div>
                                <div class="text-sm text-gray-600 dark:text-gray-300">Start a timer or stopwatch to begin tracking</div>
                            </div>
                        </div>
                    `;
                }
            }
            
            // Update goals progress display
            function updateGoalsProgress(goals) {
                goalsProgressContainerEl.innerHTML = '';
                
                if (goals.length === 0) {
                    noGoalsMessageEl.classList.remove('hidden');
                    return;
                }
                
                noGoalsMessageEl.classList.add('hidden');
                
                // Get today's date
                const today = formatDate(new Date());
                
                goals.forEach(goal => {
                    // Create goal progress element
                    const goalProgressEl = document.createElement('div');
                    goalProgressEl.className = 'mb-4 p-3 border border-gray-200 rounded-lg dark:border-gray-700';
                    
                    // Get daily summary for this goal
                    if (db) {
                        const transaction = db.transaction(['dailySummary'], 'readonly');
                        const store = transaction.objectStore('dailySummary');
                        const request = store.get(`${goal.id}_${today}`);
                        
                        request.onsuccess = () => {
                            const summary = request.result;
                            const totalSeconds = summary ? summary.totalSeconds : 0;
                            const targetSeconds = goal.dailyTargetMinutes * 60;
                            const percentage = Math.min(100, (totalSeconds / targetSeconds) * 100);
                            
                            goalProgressEl.innerHTML = `
                                <div class="flex justify-between mb-1">
                                    <div class="font-medium dark:text-white">${goal.name}</div>
                                    <div class="text-sm font-semibold dark:text-white">${Math.round(percentage)}%</div>
                                </div>
                                <div class="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                                    <div class="bg-blue-500 h-2 rounded-full" style="width: ${percentage}%"></div>
                                </div>
                                <div class="flex justify-between mt-1 text-sm">
                                    <div class="text-gray-600 dark:text-gray-300">${formatTime(totalSeconds)} / ${formatTime(targetSeconds)}</div>
                                    <div class="${percentage >= 100 ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-300'}">
                                        ${percentage >= 100 ? 'Completed' : 'In progress'}
                                    </div>
                                </div>
                            `;
                        };
                    }
                    
                    goalsProgressContainerEl.appendChild(goalProgressEl);
                });
            }
            
            // Update goals list
            function updateGoalsList(goals) {
                goalsListEl.innerHTML = '';
                
                if (goals.length === 0) {
                    goalsListEl.innerHTML = `
                        <div class="text-center py-8 text-gray-500 dark:text-gray-400">
                            <i class="fas fa-bullseye text-3xl mb-3"></i>
                            <div>No goals created yet. Add your first goal above!</div>
                        </div>
                    `;
                    return;
                }
                
                goals.forEach(goal => {
                    const goalEl = document.createElement('div');
                    goalEl.className = 'p-4 border border-gray-200 rounded-lg dark:border-gray-700';
                    
                    // Get today's summary for this goal
                    const today = formatDate(new Date());
                    
                    if (db) {
                        const transaction = db.transaction(['dailySummary'], 'readonly');
                        const store = transaction.objectStore('dailySummary');
                        const request = store.get(`${goal.id}_${today}`);
                        
                        request.onsuccess = () => {
                            const summary = request.result;
                            const totalSeconds = summary ? summary.totalSeconds : 0;
                            const targetSeconds = goal.dailyTargetMinutes * 60;
                            const percentage = Math.min(100, (totalSeconds / targetSeconds) * 100);
                            
                            goalEl.innerHTML = `
                                <div class="flex justify-between items-start mb-2">
                                    <div>
                                        <div class="font-bold text-lg dark:text-white">${goal.name}</div>
                                        <div class="text-sm text-gray-600 dark:text-gray-300">Daily target: ${goal.dailyTargetMinutes} min (${formatTime(targetSeconds)})</div>
                                    </div>
                                    <button class="delete-goal-btn text-red-500 hover:text-red-700 p-1" data-id="${goal.id}">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                                <div class="mb-2">
                                    <div class="flex justify-between text-sm mb-1">
                                        <span class="dark:text-white">Today's progress</span>
                                        <span class="font-semibold dark:text-white">${formatTime(totalSeconds)} / ${formatTime(targetSeconds)}</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                                        <div class="bg-blue-500 h-2.5 rounded-full" style="width: ${percentage}%"></div>
                                    </div>
                                </div>
                                <div class="flex justify-between text-sm">
                                    <span class="${percentage >= 100 ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-300'}">
                                        <i class="fas ${percentage >= 100 ? 'fa-check-circle' : 'fa-clock'} mr-1"></i>
                                        ${percentage >= 100 ? 'Completed today' : `${Math.round(percentage)}% complete`}
                                    </span>
                                    <span class="text-gray-500 dark:text-gray-400">
                                        Created: ${formatDateDisplay(goal.createdAt)}
                                    </span>
                                </div>
                            `;
                            
                            // Add delete event listener
                            const deleteBtn = goalEl.querySelector('.delete-goal-btn');
                            deleteBtn.addEventListener('click', function() {
                                const goalId = parseInt(this.getAttribute('data-id'));
                                showConfirmModal(
                                    'Delete Goal',
                                    `Are you sure you want to delete "${goal.name}"? This will also delete all associated sessions.`,
                                    () => {
                                        deleteGoal(goalId).then(() => {
                                            showNotification(`Goal "${goal.name}" deleted`);
                                        }).catch(error => {
                                            showNotification('Error deleting goal', true);
                                        });
                                    }
                                );
                            });
                        };
                    }
                    
                    goalsListEl.appendChild(goalEl);
                });
            }
            
            // Update goal selects in timer and stopwatch
            function updateGoalSelects() {
                if (!db) return;
                
                const transaction = db.transaction(['goals'], 'readonly');
                const store = transaction.objectStore('goals');
                const request = store.getAll();
                
                request.onsuccess = () => {
                    const goals = request.result;
                    
                    // Clear existing options (except first one)
                    [timerGoalSelectEl, stopwatchGoalSelectEl, goalFilterEl].forEach(selectEl => {
                        // Keep the first option
                        while (selectEl.options.length > 1) {
                            selectEl.remove(1);
                        }
                    });
                    
                    // Add goal options
                    goals.forEach(goal => {
                        const option1 = document.createElement('option');
                        option1.value = goal.id;
                        option1.textContent = goal.name;
                        timerGoalSelectEl.appendChild(option1.cloneNode(true));
                        
                        const option2 = option1.cloneNode(true);
                        stopwatchGoalSelectEl.appendChild(option2);
                        
                        const option3 = option1.cloneNode(true);
                        goalFilterEl.appendChild(option3);
                    });
                };
            }
            
            // Update linked goal display
            function updateLinkedGoalDisplay(goalId, type) {
                if (!goalId) {
                    if (type === 'timer') {
                        timerLinkedGoalEl.textContent = 'None';
                    }
                    return;
                }
                
                if (!db) return;
                
                const transaction = db.transaction(['goals'], 'readonly');
                const store = transaction.objectStore('goals');
                const request = store.get(goalId);
                
                request.onsuccess = () => {
                    const goal = request.result;
                    if (goal && type === 'timer') {
                        timerLinkedGoalEl.textContent = goal.name;
                    }
                };
            }
            
            // Update history table
            function updateHistoryTable(sessions) {
                historyTableEl.innerHTML = '';
                
                if (sessions.length === 0) {
                    historyTableEl.innerHTML = `
                        <tr>
                            <td colspan="7" class="text-center py-8 text-gray-500 dark:text-gray-400">
                                No sessions found matching your filters
                            </td>
                        </tr>
                    `;
                    
                    // Update summary stats
                    filteredSessionsEl.textContent = '0';
                    filteredTotalTimeEl.textContent = '00:00:00';
                    filteredAvgTimeEl.textContent = '00:00:00';
                    return;
                }
                
                // Sort sessions by start time (newest first)
                sessions.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
                
                let totalSeconds = 0;
                
                sessions.forEach(session => {
                    const row = document.createElement('tr');
                    row.className = 'border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700';
                    
                    const startTime = new Date(session.startTime);
                    const endTime = new Date(session.endTime);
                    
                    // Get goal name if exists
                    let goalName = 'None';
                    if (session.goalId && db) {
                        // In a real implementation, we would get the goal name from the goal object
                        // For simplicity, we'll just show the ID
                        goalName = `Goal #${session.goalId}`;
                    }
                    
                    row.innerHTML = `
                        <td class="py-3 px-4 dark:text-white">${formatDateDisplay(startTime)}</td>
                        <td class="py-3 px-4 dark:text-white">${startTime.toLocaleTimeString('en-US', { hour12: false })}</td>
                        <td class="py-3 px-4 dark:text-white">${endTime.toLocaleTimeString('en-US', { hour12: false })}</td>
                        <td class="py-3 px-4 dark:text-white">${formatTime(session.durationSeconds)}</td>
                        <td class="py-3 px-4">
                            <span class="px-2 py-1 rounded-full text-xs font-semibold ${session.type === 'timer' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'}">
                                ${session.type === 'timer' ? 'Timer' : 'Stopwatch'}
                            </span>
                        </td>
                        <td class="py-3 px-4 dark:text-white">${goalName}</td>
                        <td class="py-3 px-4">
                            <button class="delete-session-btn text-red-500 hover:text-red-700 p-1 dark:text-red-400 dark:hover:text-red-300" data-id="${session.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    `;
                    
                    historyTableEl.appendChild(row);
                    
                    // Add delete event listener
                    const deleteBtn = row.querySelector('.delete-session-btn');
                    deleteBtn.addEventListener('click', function() {
                        const sessionId = parseInt(this.getAttribute('data-id'));
                        showConfirmModal(
                            'Delete Session',
                            'Are you sure you want to delete this session?',
                            () => {
                                deleteSession(sessionId).then(() => {
                                    showNotification('Session deleted');
                                }).catch(error => {
                                    showNotification('Error deleting session', true);
                                });
                            }
                        );
                    });
                    
                    totalSeconds += session.durationSeconds;
                });
                
                // Update summary stats
                filteredSessionsEl.textContent = sessions.length;
                filteredTotalTimeEl.textContent = formatTime(totalSeconds);
                filteredAvgTimeEl.textContent = formatTime(Math.round(totalSeconds / sessions.length));
            }
            
            // Update recent sessions table on dashboard
            function updateRecentSessionsTable(sessions) {
                recentSessionsTableEl.innerHTML = '';
                
                if (sessions.length === 0) {
                    recentSessionsTableEl.innerHTML = `
                        <tr>
                            <td colspan="4" class="text-center py-4 text-gray-500 dark:text-gray-400">
                                No sessions recorded yet
                            </td>
                        </tr>
                    `;
                    return;
                }
                
                sessions.forEach(session => {
                    const row = document.createElement('tr');
                    row.className = 'border-b border-gray-200 dark:border-gray-700';
                    
                    const startTime = new Date(session.startTime);
                    
                    // Get goal name if exists
                    let goalName = 'None';
                    if (session.goalId && db) {
                        // In a real implementation, we would get the goal name from the goal object
                        goalName = `Goal #${session.goalId}`;
                    }
                    
                    row.innerHTML = `
                        <td class="py-2 dark:text-white">${startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                        <td class="py-2 dark:text-white">${formatTime(session.durationSeconds)}</td>
                        <td class="py-2">
                            <span class="px-2 py-1 rounded-full text-xs font-semibold ${session.type === 'timer' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'}">
                                ${session.type === 'timer' ? 'Timer' : 'Stopwatch'}
                            </span>
                        </td>
                        <td class="py-2 dark:text-white">${goalName}</td>
                    `;
                    
                    recentSessionsTableEl.appendChild(row);
                });
            }
            
            // Update dashboard stats
            function updateDashboardStats() {
                // Get today's date
                const today = formatDate(new Date());
                
                // Get start of week (Sunday)
                const now = new Date();
                const startOfWeek = new Date(now);
                startOfWeek.setDate(now.getDate() - now.getDay());
                const startOfWeekFormatted = formatDate(startOfWeek);
                
                if (!db) return;
                
                const transaction = db.transaction(['sessions'], 'readonly');
                const store = transaction.objectStore('sessions');
                const request = store.getAll();
                
                request.onsuccess = () => {
                    const allSessions = request.result;
                    
                    // Filter sessions for today
                    const todaySessions = allSessions.filter(s => s.date === today);
                    const weekSessions = allSessions.filter(s => s.date >= startOfWeekFormatted);
                    
                    // Calculate total time for today
                    let totalSecondsToday = 0;
                    todaySessions.forEach(session => {
                        totalSecondsToday += session.durationSeconds;
                    });
                    
                    // Update UI
                    todaySessionsEl.textContent = todaySessions.length;
                    weekSessionsEl.textContent = weekSessions.length;
                    dashboardTotalTimeEl.textContent = formatTime(totalSecondsToday);
                    totalTimeTodayEl.textContent = formatTime(totalSecondsToday);
                    
                    // Update goals completion stats
                    updateGoalsCompletionStats();
                };
            }
            
            // Update goals completion stats
            function updateGoalsCompletionStats() {
                if (!db) return;
                
                // Get today's date
                const today = formatDate(new Date());
                
                const transaction = db.transaction(['dailySummary'], 'readonly');
                const store = transaction.objectStore('dailySummary');
                const index = store.index('date');
                const request = index.getAll(today);
                
                request.onsuccess = () => {
                    const todaySummaries = request.result;
                    
                    let completedCount = 0;
                    let incompleteCount = 0;
                    
                    todaySummaries.forEach(summary => {
                        if (summary.isCompleted) {
                            completedCount++;
                        } else {
                            incompleteCount++;
                        }
                    });
                    
                    completedGoalsEl.textContent = completedCount;
                    incompleteGoalsEl.textContent = incompleteCount;
                };
            }
            
            // Check for active sessions on load
            function checkForActiveSessions() {
                loadActiveTimer();
                loadActiveStopwatch();
            }
            
            // ========== MODAL FUNCTIONS ==========
            // Show confirmation modal
            function showConfirmModal(title, message, confirmCallback) {
                confirmModalTitleEl.textContent = title;
                confirmModalMessageEl.textContent = message;
                confirmModalEl.classList.remove('hidden');
                
                // Set up confirm button
                confirmModalConfirmBtn.onclick = function() {
                    confirmModalEl.classList.add('hidden');
                    if (confirmCallback) confirmCallback();
                };
                
                // Set up cancel button
                confirmModalCancelBtn.onclick = function() {
                    confirmModalEl.classList.add('hidden');
                };
            }
            
            // ========== EVENT LISTENERS ==========
            // Tab navigation
            tabButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const tabId = this.getAttribute('data-tab');

                    // Update active tab button styles for all tab buttons (desktop + mobile)
                    tabButtons.forEach(btn => {
                        btn.classList.remove('text-blue-500', 'dark:text-blue-400');
                        btn.classList.add('text-gray-500', 'hover:text-blue-500', 'dark:text-gray-400', 'dark:hover:text-blue-400');
                        btn.classList.remove('active');
                        btn.removeAttribute('aria-current');
                    });

                    // Mark this button active (both semantic and visual)
                    this.classList.remove('text-gray-500', 'hover:text-blue-500', 'dark:text-gray-400', 'dark:hover:text-blue-400');
                    this.classList.add('text-blue-500', 'dark:text-blue-400');
                    this.classList.add('active');
                    this.setAttribute('aria-current', 'page');

                    // Show active tab content
                    document.querySelectorAll('.tab-content').forEach(content => {
                        content.classList.remove('active');
                    });
                    const target = document.getElementById(tabId);
                    if (target) target.classList.add('active');

                    // Update current tab
                    currentTab = tabId;
                    localStorage.setItem('currentTab', tabId);
                });
            });
            
            // Quick start buttons
            document.querySelectorAll('.quick-start-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const minutes = parseInt(this.getAttribute('data-minutes'));
                    
                    // Set timer to the specified minutes
                    timerMinutesEl.value = minutes;
                    timerSecondsEl.value = 0;
                    
                    // Update timer state
                    timerState.totalSeconds = minutes * 60;
                    timerState.remainingSeconds = minutes * 60;
                    
                    // Update display
                    updateTimerDisplay();
                    
                    // Switch to timer tab
                    document.querySelector(`.tab-btn[data-tab="timer"]`).click();
                    
                    showNotification(`Timer set to ${minutes} minutes`);
                });
            });
            
            // Timer preset buttons
            document.querySelectorAll('.timer-preset-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const minutes = parseInt(this.getAttribute('data-minutes'));
                    
                    // Set timer to the specified minutes
                    timerMinutesEl.value = minutes;
                    timerSecondsEl.value = 0;
                    
                    // Update timer state
                    timerState.totalSeconds = minutes * 60;
                    timerState.remainingSeconds = minutes * 60;
                    
                    // Update display
                    updateTimerDisplay();
                    
                    showNotification(`Timer set to ${minutes} minutes`);
                });
            });
            
            // Timer adjust buttons
            document.querySelectorAll('.timer-adjust-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const field = this.getAttribute('data-field');
                    const change = parseInt(this.getAttribute('data-change'));
                    
                    let currentValue = parseInt(document.getElementById(`timer${field.charAt(0).toUpperCase() + field.slice(1)}`).value);
                    let newValue = currentValue + change;
                    
                    // Apply limits
                    if (field === 'minutes') {
                        newValue = Math.max(0, Math.min(60, newValue));
                    } else {
                        newValue = Math.max(0, Math.min(59, newValue));
                    }
                    
                    // Update input
                    document.getElementById(`timer${field.charAt(0).toUpperCase() + field.slice(1)}`).value = newValue;
                    
                    // Update timer state
                    timerState.totalSeconds = (parseInt(timerMinutesEl.value) * 60) + parseInt(timerSecondsEl.value);
                    timerState.remainingSeconds = timerState.totalSeconds;
                    
                    // Update display
                    updateTimerDisplay();
                });
            });
            
            // Timer input changes
            timerMinutesEl.addEventListener('change', function() {
                let value = parseInt(this.value) || 0;
                value = Math.max(0, Math.min(60, value));
                this.value = value;
                
                timerState.totalSeconds = (value * 60) + parseInt(timerSecondsEl.value);
                timerState.remainingSeconds = timerState.totalSeconds;
                updateTimerDisplay();
            });
            
            timerSecondsEl.addEventListener('change', function() {
                let value = parseInt(this.value) || 0;
                value = Math.max(0, Math.min(59, value));
                this.value = value;
                
                timerState.totalSeconds = (parseInt(timerMinutesEl.value) * 60) + value;
                timerState.remainingSeconds = timerState.totalSeconds;
                updateTimerDisplay();
            });
            
            // Timer controls
            timerStartBtn.addEventListener('click', startTimer);
            timerPauseBtn.addEventListener('click', pauseTimer);
            timerResetBtn.addEventListener('click', resetTimer);
            
            // Timer goal selection
            timerGoalSelectEl.addEventListener('change', function() {
                timerState.goalId = this.value ? parseInt(this.value) : null;
                updateLinkedGoalDisplay(timerState.goalId, 'timer');
            });
            
            // Stopwatch controls
            stopwatchStartBtn.addEventListener('click', startStopwatch);
            stopwatchPauseBtn.addEventListener('click', pauseStopwatch);
            stopwatchLapBtn.addEventListener('click', addLap);
            stopwatchStopBtn.addEventListener('click', stopStopwatch);
            stopwatchResetBtn.addEventListener('click', resetStopwatch);
            saveStopwatchSessionBtn.addEventListener('click', saveStopwatchSession);
            
            // Stopwatch goal selection
            stopwatchGoalSelectEl.addEventListener('change', function() {
                stopwatchState.goalId = this.value ? parseInt(this.value) : null;
            });
            
            // Add goal form
            addGoalFormEl.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const name = goalNameEl.value.trim();
                const target = parseInt(goalTargetEl.value);
                
                if (!name) {
                    showNotification('Please enter a goal name', true);
                    return;
                }
                
                if (!target || target < 1 || target > 1440) {
                    showNotification('Please enter a valid target between 1 and 1440 minutes', true);
                    return;
                }
                
                const goal = {
                    name: name,
                    dailyTargetMinutes: target
                };
                
                saveGoal(goal).then(() => {
                    showNotification(`Goal "${name}" added successfully`);
                    goalNameEl.value = '';
                    goalTargetEl.value = '';
                }).catch(error => {
                    // Error notification is shown in saveGoal function
                });
            });
            
            // History filters
            dateFilterEl.addEventListener('change', updateHistoryWithFilters);
            typeFilterEl.addEventListener('change', updateHistoryWithFilters);
            goalFilterEl.addEventListener('change', updateHistoryWithFilters);
            
            function updateHistoryWithFilters() {
                const filters = {
                    dateRange: dateFilterEl.value,
                    type: typeFilterEl.value,
                    goalId: goalFilterEl.value
                };
                
                loadSessions(filters);
            }
            
            // Clear all history button
            clearAllHistoryBtn.addEventListener('click', function() {
                showConfirmModal(
                    'Clear All History',
                    'Are you sure you want to delete ALL sessions? This action cannot be undone.',
                    () => {
                        if (!db) return;
                        
                        const transaction = db.transaction(['sessions', 'dailySummary'], 'readwrite');
                        const sessionsStore = transaction.objectStore('sessions');
                        const summaryStore = transaction.objectStore('dailySummary');
                        
                        // Clear all sessions
                        const clearSessionsRequest = sessionsStore.clear();
                        const clearSummaryRequest = summaryStore.clear();
                        
                        clearSessionsRequest.onsuccess = () => {
                            console.log('All sessions cleared');
                            
                            // Update UI
                            updateHistoryTable([]);
                            updateRecentSessionsTable([]);
                            updateDashboardStats();
                            
                            showNotification('All history cleared');
                        };
                        
                        clearSessionsRequest.onerror = (event) => {
                            console.error('Error clearing sessions:', event.target.error);
                            showNotification('Error clearing history', true);
                        };
                    }
                );
            });
            
            // View all history button
            viewAllHistoryBtn.addEventListener('click', function() {
                // Switch to history tab
                document.querySelector(`.tab-btn[data-tab="history"]`).click();
            });
            
            // Theme toggle
            themeToggleBtn.addEventListener('click', function() {
                const isDark = document.documentElement.classList.toggle('dark');
                themeIconEl.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
            });
            
            // Close timer modal
            closeTimerModalBtn.addEventListener('click', function() {
                timerCompleteModalEl.classList.add('hidden');
            });
            
            // ========== INITIALIZATION ==========
            // Initialize the application
            function init() {
                // Initialize IndexedDB
                initDB().then(() => {
                    console.log('App initialized successfully');
                }).catch(error => {
                    console.error('Failed to initialize app:', error);
                    showNotification('Failed to initialize. Please refresh the page.', true);
                });
                
                // Set up current time updates
                updateCurrentTime();
                setInterval(updateCurrentTime, 1000);
                
                // Load theme from localStorage
                const savedTheme = localStorage.getItem('theme');
                if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                    themeIconEl.className = 'fas fa-sun';
                }
                
                // Load last opened tab
                const savedTab = localStorage.getItem('currentTab');
                if (savedTab && document.querySelector(`.tab-btn[data-tab="${savedTab}"]`)) {
                    document.querySelector(`.tab-btn[data-tab="${savedTab}"]`).click();
                }
                
                // Initialize timer display
                updateTimerDisplay();
                
                // Update dashboard stats periodically
                setInterval(updateDashboardStats, 60000); // Update every minute
                
                // Show welcome message
                setTimeout(() => {
                    showNotification('Welcome to Time Tracker!');
                }, 1000);
            }
            
            // Start the application
            init();
        });
    
