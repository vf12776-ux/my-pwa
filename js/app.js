class MoodTracker {
    constructor() {
        this.selectedMood = null;
        this.storageKey = 'moodTrackerData';
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadHistory();
        this.checkTodayEntry();
        console.log('MoodTracker инициализирован');
    }
    
    setupEventListeners() {
        // Кнопки настроения
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectMood(e.target.dataset.mood);
            });
        });
        
        // Кнопка сохранения
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveMood();
        });
    }
    
    selectMood(moodValue) {
        // Снимаем выделение
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Выделяем выбранное
        const selectedBtn = document.querySelector(`[data-mood="${moodValue}"]`);
        if (selectedBtn) {
            selectedBtn.classList.add('selected');
            this.selectedMood = moodValue;
        }
    }
    
    saveMood() {
        if (!this.selectedMood) {
            alert('Пожалуйста, выберите настроение');
            return;
        }
        
        const today = new Date().toDateString();
        const moodData = this.getMoodData();
        
        moodData[today] = {
            mood: this.selectedMood,
            timestamp: new Date().toISOString(),
            date: today
        };
        
        localStorage.setItem(this.storageKey, JSON.stringify(moodData));
        this.loadHistory();
        
        // Анимация успеха
        const saveBtn = document.getElementById('saveBtn');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = '✓ Сохранено!';
        saveBtn.style.background = 'linear-gradient(45deg, #4CAF50, #45a049)';
        
        setTimeout(() => {
            saveBtn.textContent = originalText;
            saveBtn.style.background = 'linear-gradient(45deg, #667eea, #764ba2)';
        }, 1500);
        
        this.selectedMood = null;
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
    }
    
    getMoodData() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : {};
    }
    
    loadHistory() {
        const moodData = this.getMoodData();
        const historyElement = document.getElementById('historyList');
        
        if (Object.keys(moodData).length === 0) {
            historyElement.innerHTML = '<div class="empty-history">История пуста. Добавьте первое настроение!</div>';
            return;
        }
        
        // Сортируем по дате (новые сверху)
        const sortedEntries = Object.values(moodData)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 7);
        
        const moodLabels = {
            '1': { emoji: '😢', text: 'Плохо' },
            '2': { emoji: '🙁', text: 'Не очень' },
            '3': { emoji: '😐', text: 'Нормально' },
            '4': { emoji: '😊', text: 'Хорошо' },
            '5': { emoji: '😍', text: 'Отлично!' }
        };
        
        let html = '';
        sortedEntries.forEach(entry => {
            const mood = moodLabels[entry.mood];
            const date = new Date(entry.timestamp);
            const dateStr = date.toLocaleDateString('ru-RU', {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
            });
            
            html += `
                <div class="history-item">
                    <div class="mood-emoji">${mood.emoji}</div>
                    <div class="mood-text">${mood.text}</div>
                    <div class="mood-date">${dateStr}</div>
                </div>
            `;
        });
        
        historyElement.innerHTML = html;
    }
    
    checkTodayEntry() {
        const today = new Date().toDateString();
        const moodData = this.getMoodData();
        
        if (moodData[today]) {
            this.selectMood(moodData[today].mood);
        }
    }
}

// Запускаем при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    const app = new MoodTracker();
    window.app = app; // Для отладки в консоли
    
    // Проверяем режим PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('Запущено как установленное PWA');
        document.querySelector('.install-hint').style.display = 'none';
    }
    
    // Проверяем поддержку Service Worker
    if (!('serviceWorker' in navigator)) {
        console.warn('Service Worker не поддерживается');
    }
});