// ==================== 遊戲狀態 ====================
let currentLevel = 0;
let currentQuestion = 0;
let correctAnswers = 0;
let errorCount = 0;
let questions = [];
let levelStars = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0
};

// ==================== WEB AUDIO API 音效 ====================
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'correct') {
        // 高音成功音效 (440 Hz)
        oscillator.frequency.value = 440;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } else if (type === 'incorrect') {
        // 低音錯誤音效 (220 Hz)
        oscillator.frequency.value = 220;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.4);
    } else if (type === 'victory') {
        // 勝利音效序列: C5 -> E5 -> G5
        const frequencies = [523, 659, 784];
        frequencies.forEach((freq, index) => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.3, audioContext.currentTime + index * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.15 + 0.3);
            osc.start(audioContext.currentTime + index * 0.15);
            osc.stop(audioContext.currentTime + index * 0.15 + 0.3);
        });
    }
}

// ==================== 本地儲存 ====================
function loadStars() {
    const saved = localStorage.getItem('magicForestStars');
    if (saved) {
        levelStars = JSON.parse(saved);
    }
    updateStarDisplay();
}

function saveStars() {
    localStorage.setItem('magicForestStars', JSON.stringify(levelStars));
}

function updateStarDisplay() {
    for (let i = 1; i <= 6; i++) {
        const starsContainer = document.getElementById(`stars-${i}`);
        const stars = starsContainer.querySelectorAll('.star');
        const earnedStars = levelStars[i];

        stars.forEach((star, index) => {
            if (index < earnedStars) {
                star.textContent = '★';
                star.classList.add('filled');
            } else {
                star.textContent = '☆';
                star.classList.remove('filled');
            }
        });
    }
}

// ==================== 工具函數 ====================
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ==================== 題目產生器 ====================

// 第一關：兩位數加減法（需進位/退位）
function generateLevel1Question() {
    const isAddition = Math.random() > 0.5;
    let num1, num2, answer;

    if (isAddition) {
        // 確保有進位
        num1 = randomInt(25, 75);
        num2 = randomInt(25, 75);
        answer = num1 + num2;

        // 產生合理的錯誤答案
        const wrongAnswers = [
            answer + 10,
            answer - 10,
            answer + randomInt(1, 9)
        ];

        return {
            question: `${num1} + ${num2} = ?`,
            answer: answer,
            choices: shuffle([answer, ...wrongAnswers])
        };
    } else {
        // 確保有退位
        num1 = randomInt(50, 99);
        num2 = randomInt(20, num1 - 10);
        answer = num1 - num2;

        const wrongAnswers = [
            answer + 10,
            answer - 10,
            answer + randomInt(1, 9)
        ];

        return {
            question: `${num1} - ${num2} = ?`,
            answer: answer,
            choices: shuffle([answer, ...wrongAnswers])
        };
    }
}

// 第二關：應用題
function generateLevel2Question() {
    const scenarios = [
        () => {
            const initial = randomInt(10, 30);
            const eaten = randomInt(5, initial - 5);
            const bought = randomInt(5, 20);
            const answer = initial - eaten + bought;
            return {
                question: `小明有 ${initial} 顆糖果，吃了 ${eaten} 顆，又買了 ${bought} 顆。現在有幾顆糖果？`,
                answer: answer,
                choices: shuffle([answer, answer + 5, answer - 5, initial + bought])
            };
        },
        () => {
            const boys = randomInt(15, 35);
            const girls = randomInt(15, 35);
            const answer = boys + girls;
            return {
                question: `公園裡有 ${boys} 個男生和 ${girls} 個女生在玩。一共有幾個小朋友？`,
                answer: answer,
                choices: shuffle([answer, answer + 10, answer - 10, boys + randomInt(5, 15)])
            };
        },
        () => {
            const total = randomInt(40, 80);
            const given = randomInt(15, total - 10);
            const answer = total - given;
            return {
                question: `媽媽買了 ${total} 顆蘋果，送給鄰居 ${given} 顆。還剩下幾顆蘋果？`,
                answer: answer,
                choices: shuffle([answer, answer + 10, total, given])
            };
        },
        () => {
            const first = randomInt(10, 25);
            const second = randomInt(10, 25);
            const third = randomInt(10, 25);
            const answer = first + second + third;
            return {
                question: `小華第一天看了 ${first} 頁書，第二天看了 ${second} 頁，第三天看了 ${third} 頁。一共看了幾頁？`,
                answer: answer,
                choices: shuffle([answer, answer + 10, answer - 10, first + second])
            };
        }
    ];

    const scenario = scenarios[randomInt(0, scenarios.length - 1)];
    return scenario();
}

// 第三關：乘法（九九乘法表）
function generateLevel3Question() {
    const num1 = randomInt(2, 9);
    const num2 = randomInt(2, 9);
    const answer = num1 * num2;

    const wrongAnswers = [
        answer + num1,
        answer - num2,
        (num1 + 1) * num2
    ];

    return {
        question: `${num1} × ${num2} = ?`,
        answer: answer,
        choices: shuffle([answer, ...wrongAnswers])
    };
}

// 第四關：數字比大小
function generateLevel4Question() {
    const num1 = randomInt(100, 999);
    let num2 = randomInt(100, 999);

    // 確保數字不同
    while (num1 === num2) {
        num2 = randomInt(100, 999);
    }

    let answer;
    if (num1 > num2) {
        answer = '>';
    } else if (num1 < num2) {
        answer = '<';
    } else {
        answer = '=';
    }

    return {
        question: `${num1} __ ${num2}`,
        answer: answer,
        choices: ['<', '>', '='],
        isComparison: true
    };
}

// 第五關：錢幣問題
function generateLevel5Question() {
    const scenarios = [
        () => {
            const price = randomInt(20, 80);
            const paid = Math.ceil(price / 10) * 10 + randomInt(0, 2) * 10;
            const answer = paid - price;
            return {
                question: `買一個玩具 ${price} 元，付了 ${paid} 元，應該找回多少錢？`,
                answer: answer,
                choices: shuffle([answer, answer + 5, answer - 5, price])
            };
        },
        () => {
            const item1 = randomInt(15, 40);
            const item2 = randomInt(15, 40);
            const answer = item1 + item2;
            return {
                question: `買一枝筆 ${item1} 元和一本筆記本 ${item2} 元，一共要付多少錢？`,
                answer: answer,
                choices: shuffle([answer, answer + 10, answer - 10, item1])
            };
        },
        () => {
            const saved = randomInt(50, 150);
            const spent = randomInt(20, saved - 10);
            const answer = saved - spent;
            return {
                question: `小美存了 ${saved} 元，買東西花了 ${spent} 元。還剩下多少錢？`,
                answer: answer,
                choices: shuffle([answer, answer + 10, saved, spent])
            };
        }
    ];

    const scenario = scenarios[randomInt(0, scenarios.length - 1)];
    return scenario();
}

// 第六關：認識時鐘
function generateLevel6Question() {
    const hour = randomInt(1, 12);
    const minuteOptions = [0, 30, 5, 10, 15, 20, 25, 35, 40, 45, 50, 55];
    const minute = minuteOptions[randomInt(0, minuteOptions.length - 1)];

    let timeText;
    if (minute === 0) {
        timeText = `${hour}:00`;
    } else if (minute === 30) {
        timeText = `${hour}:30`;
    } else {
        timeText = `${hour}:${minute.toString().padStart(2, '0')}`;
    }

    // 產生錯誤答案
    const wrongHours = [
        hour === 12 ? 1 : hour + 1,
        hour === 1 ? 12 : hour - 1,
        hour === 11 ? 1 : hour + 2
    ];

    const wrongAnswers = wrongHours.map(h => {
        if (minute === 0) return `${h}:00`;
        if (minute === 30) return `${h}:30`;
        return `${h}:${minute.toString().padStart(2, '0')}`;
    });

    return {
        question: '這個時鐘顯示的時間是？',
        answer: timeText,
        choices: shuffle([timeText, ...wrongAnswers]),
        clockTime: { hour, minute }
    };
}

// ==================== 遊戲流程 ====================
function startLevel(level) {
    currentLevel = level;
    currentQuestion = 0;
    correctAnswers = 0;
    errorCount = 0;

    // 為這個關卡產生 10 題
    questions = [];
    for (let i = 0; i < 10; i++) {
        switch (level) {
            case 1:
                questions.push(generateLevel1Question());
                break;
            case 2:
                questions.push(generateLevel2Question());
                break;
            case 3:
                questions.push(generateLevel3Question());
                break;
            case 4:
                questions.push(generateLevel4Question());
                break;
            case 5:
                questions.push(generateLevel5Question());
                break;
            case 6:
                questions.push(generateLevel6Question());
                break;
        }
    }

    // 更新介面
    const levelNames = {
        1: '🧙‍♂️ 數字魔法師',
        2: '🗺️ 故事迷宮',
        3: '⚔️ 乘法探險家',
        4: '👹 大小魔王戰',
        5: '💰 錢幣大富翁',
        6: '🕐 時間魔法鐘'
    };

    document.getElementById('levelTitle').textContent = levelNames[level];
    document.getElementById('levelMap').classList.add('hidden');
    document.getElementById('gameArea').classList.remove('hidden');

    showQuestion();
}

function showQuestion() {
    if (currentQuestion >= 10 || errorCount >= 4) {
        endLevel();
        return;
    }

    const q = questions[currentQuestion];

    // 更新統計資料
    document.getElementById('questionNumber').textContent = currentQuestion + 1;
    document.getElementById('errorCount').textContent = errorCount;

    // 顯示題目
    document.getElementById('questionText').textContent = q.question;

    // 處理第六關的時鐘顯示
    const clockDisplay = document.getElementById('clockDisplay');
    if (currentLevel === 6 && q.clockTime) {
        clockDisplay.classList.remove('hidden');
        drawClock(q.clockTime.hour, q.clockTime.minute);
    } else {
        clockDisplay.classList.add('hidden');
    }

    // 建立答案按鈕
    const container = document.getElementById('answersContainer');
    container.innerHTML = '';

    q.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = choice;
        btn.onclick = () => checkAnswer(choice, q.answer, btn);
        container.appendChild(btn);
    });
}

function drawClock(hour, minute) {
    const hourHand = document.getElementById('hourHand');
    const minuteHand = document.getElementById('minuteHand');

    // 計算角度（12點為0度）
    const minuteAngle = (minute / 60) * 360;
    const hourAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30;

    // 套用旋轉
    hourHand.setAttribute('transform', `rotate(${hourAngle} 100 100)`);
    minuteHand.setAttribute('transform', `rotate(${minuteAngle} 100 100)`);
}

function checkAnswer(selected, correct, button) {
    // 停用所有按鈕
    const allButtons = document.querySelectorAll('.answer-btn');
    allButtons.forEach(btn => btn.disabled = true);

    if (selected === correct) {
        // 答對了
        button.classList.add('correct');
        playSound('correct');
        correctAnswers++;

        setTimeout(() => {
            currentQuestion++;
            showQuestion();
        }, 1000);
    } else {
        // 答錯了
        button.classList.add('incorrect');
        playSound('incorrect');
        errorCount++;

        // 標示正確答案
        allButtons.forEach(btn => {
            if (btn.textContent === correct.toString()) {
                btn.classList.add('correct');
            }
        });

        setTimeout(() => {
            if (errorCount >= 4) {
                endLevel();
            } else {
                currentQuestion++;
                showQuestion();
            }
        }, 1500);
    }
}

function endLevel() {
    // 計算星星數
    let stars = 0;
    if (correctAnswers >= 10 && errorCount <= 1) {
        stars = 3;
    } else if (correctAnswers >= 10 && errorCount <= 3) {
        stars = 2;
    } else if (correctAnswers >= 5) {
        stars = 1;
    }

    // 更新此關卡的最佳星數
    if (stars > levelStars[currentLevel]) {
        levelStars[currentLevel] = stars;
        saveStars();
    }

    // 如果獲得星星就播放勝利音效
    if (stars > 0) {
        playSound('victory');
    }

    // 顯示結果
    document.getElementById('gameArea').classList.add('hidden');
    document.getElementById('resultsScreen').classList.remove('hidden');

    document.getElementById('resultsTitle').textContent =
        stars === 0 ? '再接再厲！' : '關卡完成！';

    document.getElementById('resultsCorrect').textContent = `答對：${correctAnswers} 題`;
    document.getElementById('resultsErrors').textContent = `錯誤：${errorCount} 次`;

    // 顯示星星
    const resultsStars = document.getElementById('resultsStars');
    resultsStars.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const star = document.createElement('span');
        star.className = 'star-big';
        star.textContent = i < stars ? '★' : '☆';
        resultsStars.appendChild(star);
    }
}

function quitLevel() {
    if (confirm('確定要離開關卡嗎？進度將不會保存。')) {
        backToMap();
    }
}

function backToMap() {
    document.getElementById('gameArea').classList.add('hidden');
    document.getElementById('resultsScreen').classList.add('hidden');
    document.getElementById('levelMap').classList.remove('hidden');
    updateStarDisplay();
}

// ==================== 初始化 ====================
window.addEventListener('DOMContentLoaded', () => {
    loadStars();
});
