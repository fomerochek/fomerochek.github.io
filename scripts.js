// Telegram Web App API
let tg = window.Telegram.WebApp;

// Инициализация приложения
tg.expand();
tg.enableClosingConfirmation();

// Глобальные переменные
let userData = null;
let currentRocketGame = null;
let rocketInterval = null;

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    // Получаем данные пользователя (в реальном приложении через бэкенд)
    await loadUserData();
    
    // Обновляем интерфейс
    updateUI();
    
    // Загружаем кейсы
    loadCases();
    
    // Загружаем историю
    loadRocketHistory();
    loadTransactionHistory();
    loadNFTInventory();
}

// Загрузка данных пользователя
async function loadUserData() {
    // В реальном приложении здесь будет запрос к API
    // Для демо используем mock данные
    userData = {
        id: tg.initDataUnsafe.user?.id || 123456789,
        username: tg.initDataUnsafe.user?.username || 'user',
        balance: 15.75,
        nftCount: 3,
        totalGames: 12,
        totalWon: 45.20,
        registrationDate: '2024-01-15'
    };
}

// Обновление интерфейса
function updateUI() {
    if (!userData) return;
    
    // Обновляем баланс везде
    document.getElementById('balance').textContent = `${userData.balance} TON`;
    document.getElementById('nft-count').textContent = `🎁 ${userData.nftCount}`;
    document.getElementById('main-balance').textContent = `${userData.balance} TON`;
    document.getElementById('main-nft-count').textContent = userData.nftCount;
    document.getElementById('total-games').textContent = userData.totalGames;
    
    // Обновляем профиль
    document.getElementById('profile-username').textContent = `@${userData.username}`;
    document.getElementById('profile-userid').textContent = `ID: ${userData.id}`;
    document.getElementById('profile-registration').textContent = `Регистрация: ${userData.registrationDate}`;
    
    // Обновляем статистику профиля
    document.getElementById('total-games-count').textContent = userData.totalGames;
    document.getElementById('total-won').textContent = `${userData.totalWon} TON`;
}

// Навигация между экранами
function showScreen(screenId) {
    // Скрываем все экраны
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Показываем нужный экран
    document.getElementById(screenId).classList.add('active');
}

// Загрузка кейсов
function loadCases() {
    const casesGrid = document.getElementById('cases-grid');
    const cases = [
        {
            id: 'budget',
            name: 'Бюджетный кейс',
            price: 0.1,
            description: 'Шанс получить обычные и редкие NFT',
            chances: 'Обычные: 75%, Редкие: 20%, Эпические: 5%'
        },
        {
            id: 'medium',
            name: 'Средний кейс',
            price: 1.0,
            description: 'Лучшие шансы на редкие NFT',
            chances: 'Редкие: 60%, Эпические: 30%, Легендарные: 10%'
        },
        {
            id: 'premium',
            name: 'Премиум кейс',
            price: 5.0,
            description: 'Гарантированно эпические NFT',
            chances: 'Эпические: 70%, Легендарные: 25%, Мифические: 5%'
        }
    ];
    
    casesGrid.innerHTML = cases.map(caseItem => `
        <div class="case-item" onclick="openCase('${caseItem.id}')">
            <div class="case-header">
                <div class="case-name">${caseItem.name}</div>
                <div class="case-price">${caseItem.price} TON</div>
            </div>
            <div class="case-description">${caseItem.description}</div>
            <div class="case-chances" style="font-size: 12px; opacity: 0.7; margin-bottom: 10px;">
                ${caseItem.chances}
            </div>
            <button class="open-case-btn">Открыть за ${caseItem.price} TON</button>
        </div>
    `).join('');
}

// Открытие кейса
async function openCase(caseId) {
    if (!userData) return;
    
    const caseItem = {
        'budget': { price: 0.1 },
        'medium': { price: 1.0 },
        'premium': { price: 5.0 }
    }[caseId];
    
    if (userData.balance < caseItem.price) {
        showNotification('❌ Недостаточно средств', 'error');
        return;
    }
    
    // Симуляция открытия кейса
    showNotification('🎁 Открываем кейс...', 'info');
    
    // В реальном приложении здесь будет запрос к API
    setTimeout(() => {
        const rewards = [
            { type: 'nft', name: 'Обычный подарок', value: 0.1 },
            { type: 'nft', name: 'Редкий артефакт', value: 0.5 },
            { type: 'ton', amount: 0.5 },
            { type: 'nothing' }
        ];
        
        const reward = rewards[Math.floor(Math.random() * rewards.length)];
        
        if (reward.type === 'nft') {
            showNotification(`🎉 Вы выиграли NFT: ${reward.name} (${reward.value} TON)`, 'success');
            userData.nftCount++;
        } else if (reward.type === 'ton') {
            showNotification(`🎉 Вы выиграли ${reward.amount} TON!`, 'success');
            userData.balance += reward.amount;
        } else {
            showNotification('😔 В этот раз ничего не выпало', 'info');
        }
        
        userData.balance -= caseItem.price;
        userData.totalGames++;
        updateUI();
        
    }, 2000);
}

// Игра "Ракета"
function startRocketGame() {
    const betAmount = parseFloat(document.getElementById('bet-amount').value);
    
    if (!userData || userData.balance < betAmount) {
        showNotification('❌ Недостаточно средств', 'error');
        return;
    }
    
    if (betAmount < 0.1) {
        showNotification('❌ Минимальная ставка: 0.1 TON', 'error');
        return;
    }
    
    // Блокируем кнопки
    document.getElementById('start-rocket').disabled = true;
    document.getElementById('cash-out').disabled = false;
    
    // Генерируем точку краша
    const crashPoint = generateCrashPoint();
    let multiplier = 1.0;
    
    currentRocketGame = {
        betAmount,
        crashPoint,
        multiplier,
        isCrashed: false
    };
    
    // Запускаем анимацию
    const rocket = document.getElementById('rocket');
    const multiplierDisplay = document.getElementById('multiplier');
    
    rocket.style.bottom = '0px';
    multiplierDisplay.textContent = '1.00x';
    
    rocketInterval = setInterval(() => {
        if (currentRocketGame.isCrashed) return;
        
        multiplier += 0.01;
        currentRocketGame.multiplier = multiplier;
        
        // Обновляем отображение
        multiplierDisplay.textContent = multiplier.toFixed(2) + 'x';
        rocket.style.bottom = (multiplier * 15) + 'px';
        
        // Проверяем краш
        if (multiplier >= crashPoint) {
            crashRocket();
        }
    }, 100);
}

function cashOut() {
    if (!currentRocketGame || currentRocketGame.isCrashed) return;
    
    clearInterval(rocketInterval);
    
    const winAmount = currentRocketGame.betAmount * currentRocketGame.multiplier;
    userData.balance += winAmount;
    userData.totalGames++;
    userData.totalWon += winAmount;
    
    showNotification(`🎉 Вы успели забрать! Выигрыш: ${winAmount.toFixed(2)} TON`, 'success');
    
    // Добавляем в историю
    addRocketHistory(currentRocketGame.multiplier, winAmount);
    
    // Сбрасываем игру
    resetRocketGame();
    updateUI();
}

function crashRocket() {
    if (!currentRocketGame) return;
    
    currentRocketGame.isCrashed = true;
    clearInterval(rocketInterval);
    
    userData.balance -= currentRocketGame.betAmount;
    userData.totalGames++;
    
    showNotification(`💥 Ракета упала! Множитель: ${currentRocketGame.multiplier.toFixed(2)}x`, 'error');
    
    // Добавляем в историю
    addRocketHistory(currentRocketGame.multiplier, 0);
    
    // Сбрасываем игру
    setTimeout(resetRocketGame, 2000);
    updateUI();
}

function resetRocketGame() {
    document.getElementById('start-rocket').disabled = false;
    document.getElementById('cash-out').disabled = true;
    
    const rocket = document.getElementById('rocket');
    const multiplierDisplay = document.getElementById('multiplier');
    
    rocket.style.bottom = '0px';
    multiplierDisplay.textContent = '1.00x';
    
    currentRocketGame = null;
    clearInterval(rocketInterval);
}

function generateCrashPoint() {
    const rand = Math.random();
    if (rand <= 0.55) return 1 + Math.random() * 0.2;        // 1.00-1.20 (55%)
    if (rand <= 0.80) return 1.2 + Math.random() * 0.8;      // 1.21-2.00 (25%)
    if (rand <= 0.92) return 2 + Math.random() * 2;          // 2.01-4.00 (12%)
    if (rand <= 0.98) return 4 + Math.random() * 3;          // 4.01-7.00 (6%)
    return 7 + Math.random() * 4;                           // 7.01-11.00 (2%)
}

// История ракеты
function loadRocketHistory() {
    const history = [
        { multiplier: 2.45, win: 2.45, timestamp: '5 мин назад' },
        { multiplier: 1.23, win: 1.23, timestamp: '10 мин назад' },
        { multiplier: 4.67, win: 0, timestamp: '15 мин назад' }
    ];
    
    const historyList = document.getElementById('rocket-history-list');
    historyList.innerHTML = history.map(item => `
        <div class="history-item">
            <div style="display: flex; justify-content: space-between;">
                <span>${item.multiplier.toFixed(2)}x</span>
                <span style="color: ${item.win > 0 ? '#10b981' : '#ef4444'}">
                    ${item.win > 0 ? '+' + item.win.toFixed(2) + ' TON' : 'Потеря'}
                </span>
            </div>
            <div style="font-size: 12px; opacity: 0.7; margin-top: 5px;">
                ${item.timestamp}
            </div>
        </div>
    `).join('');
}

function addRocketHistory(multiplier, win) {
    const historyList = document.getElementById('rocket-history-list');
    const newItem = {
        multiplier,
        win,
        timestamp: 'Только что'
    };
    
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
        <div style="display: flex; justify-content: space-between;">
            <span>${multiplier.toFixed(2)}x</span>
            <span style="color: ${win > 0 ? '#10b981' : '#ef4444'}">
                ${win > 0 ? '+' + win.toFixed(2) + ' TON' : 'Потеря'}
            </span>
        </div>
        <div style="font-size: 12px; opacity: 0.7; margin-top: 5px;">
            Только что
        </div>
    `;
    
    historyList.insertBefore(historyItem, historyList.firstChild);
}

// Апгрейды
function performUpgrade() {
    showNotification('🔄 Выполняем апгрейд...', 'info');
    
    // В реальном приложении здесь будет логика апгрейда
    setTimeout(() => {
        const results = [
            { success: true, message: '🎉 Успешный апгрейд! Получена редкая NFT', type: 'success' },
            { success: false, message: '💥 Апгрейд провален! NFT уничтожены', type: 'error' },
            { success: false, message: '📉 NFT понижены до обычной редкости', type: 'warning' }
        ];
        
        const result = results[Math.floor(Math.random() * results.length)];
        showNotification(result.message, result.type);
        
        if (result.success) {
            userData.nftCount++;
        }
        
        updateUI();
    }, 2000);
}

// Загрузка истории транзакций
function loadTransactionHistory() {
    const transactions = [
        { type: 'deposit', amount: 10, description: 'Пополнение', timestamp: '2 часа назад' },
        { type: 'game', amount: -1, description: 'Кейс "Бюджетный"', timestamp: '1 час назад' },
        { type: 'win', amount: 2.45, description: 'Выигрыш в Ракете', timestamp: '30 мин назад' }
    ];
    
    const transactionList = document.getElementById('transaction-list');
    transactionList.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div style="display: flex; justify-content: space-between;">
                <span>${transaction.description}</span>
                <span style="color: ${transaction.amount > 0 ? '#10b981' : '#ef4444'}">
                    ${transaction.amount > 0 ? '+' : ''}${transaction.amount} TON
                </span>
            </div>
            <div style="font-size: 12px; opacity: 0.7; margin-top: 5px;">
                ${transaction.timestamp}
            </div>
        </div>
    `).join('');
}

// Загрузка инвентаря NFT
function loadNFTInventory() {
    const nfts = [
        { name: 'Обычный подарок', rarity: 'common', value: 0.1, emoji: '🎁' },
        { name: 'Редкий артефакт', rarity: 'rare', value: 0.5, emoji: '💎' },
        { name: 'Эпический сюрприз', rarity: 'epic', value: 2.0, emoji: '✨' }
    ];
    
    const nftGrid = document.getElementById('nft-grid');
    nftGrid.innerHTML = nfts.map(nft => `
        <div class="nft-item">
            <div class="nft-image">${nft.emoji}</div>
            <div class="nft-name">${nft.name}</div>
            <div class="nft-rarity">${getRarityName(nft.rarity)}</div>
            <div class="nft-value">${nft.value} TON</div>
        </div>
    `).join('');
}

function getRarityName(rarity) {
    const names = {
        'common': 'Обычная',
        'rare': 'Редкая',
        'epic': 'Эпическая',
        'legendary': 'Легендарная',
        'mythic': 'Мифическая'
    };
    return names[rarity] || rarity;
}

// Уведомления
function showNotification(message, type = 'info') {
    const notificationsList = document.getElementById('notifications-list');
    const notification = document.createElement('div');
    notification.className = `notification-item ${type}`;
    notification.textContent = message;
    
    notificationsList.appendChild(notification);
    
    // Автоудаление через 5 секунд
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Обработка данных от Telegram
tg.ready();