/* ==========================================
   JAVASCRIPT CORE LOGIC FOR THUNA'EE (ثنائي)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Polyfill for CanvasRenderingContext2D.roundRect for maximum browser compatibility
    if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
            if (typeof r === 'undefined') r = 0;
            if (typeof r === 'number') r = [r, r, r, r];
            if (r.length === 1) r = [r[0], r[0], r[0], r[0]];
            if (r.length === 2) r = [r[0], r[1], r[0], r[1]];
            if (r.length === 3) r = [r[0], r[1], r[2], r[1]];
            
            this.beginPath();
            this.moveTo(x + r[0], y);
            this.lineTo(x + w - r[1], y);
            this.quadraticCurveTo(x + w, y, x + w, y + r[1]);
            this.lineTo(x + w, y + h - r[2]);
            this.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
            this.lineTo(x + r[3], y + h);
            this.quadraticCurveTo(x, y + h, x, y + h - r[3]);
            this.lineTo(x, y + r[0]);
            this.quadraticCurveTo(x, y, x + r[0], y);
            this.closePath();
            return this;
        };
    }

    // DOM Elements
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    /* ==========================================
       THEME SYSTEM (LIGHT/DARK) & SOUND SYSTEM
       ========================================== */
    const savedTheme = localStorage.getItem('thunaee-theme') || 'light-theme';
    body.className = savedTheme;

    let soundEnabled = localStorage.getItem('thunaee-sound') !== 'false';
    body.classList.add(soundEnabled ? 'sound-on' : 'sound-off');

    const soundToggle = document.getElementById('sound-toggle');

    /* ==========================================
       AUDIO SYSTEM — SHARED AUDIO CONTEXT
       ========================================== */
    let sharedAudioCtx = null;

    function getAudioCtx() {
        if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
            sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
        return sharedAudioCtx;
    }

    function playTone(freq, type = 'sine', duration = 0.1, volume = 0.1) {
        if (!soundEnabled) return;
        try {
            const audioCtx = getAudioCtx();
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);

            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.error("Audio error", e);
        }
    }

    function playClick() {
        playTone(600, 'sine', 0.08, 0.04);
    }

    function playChime() {
        if (!soundEnabled) return;
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, index) => {
            setTimeout(() => {
                playTone(freq, 'triangle', 0.3, 0.06);
            }, index * 100);
        });
    }

    function playVictoryChime() {
        if (!soundEnabled) return;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, index) => {
            setTimeout(() => {
                playTone(freq, 'sine', 0.4, 0.06);
            }, index * 80);
        });
    }

    themeToggle.addEventListener('click', () => {
        playClick();
        if (body.classList.contains('light-theme')) {
            body.className = body.className.replace('light-theme', 'dark-theme');
            localStorage.setItem('thunaee-theme', 'dark-theme');
        } else {
            body.className = body.className.replace('dark-theme', 'light-theme');
            localStorage.setItem('thunaee-theme', 'light-theme');
        }
    });

    soundToggle.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
            body.classList.replace('sound-off', 'sound-on');
            localStorage.setItem('thunaee-sound', 'true');
            playTone(523.25, 'sine', 0.1, 0.05);
        } else {
            body.classList.replace('sound-on', 'sound-off');
            localStorage.setItem('thunaee-sound', 'false');
        }
    });

    /* ==========================================
       TOAST NOTIFICATION SYSTEM
       ========================================== */
    const toastContainer = document.getElementById('toast-container');

    function showToast(message, type = 'info', duration = 3000) {
        const icons = { error: '⚠️', success: '✅', info: '💡' };
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span class="toast-icon">${icons[type] || '💡'}</span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('toast-hide');
            toast.addEventListener('animationend', () => toast.remove(), { once: true });
        }, duration);
    }

    /* ==========================================
       CONFETTI ENGINE
       ========================================== */
    const confettiCanvas = document.getElementById('confetti-canvas');
    const confettiCtx = confettiCanvas.getContext('2d');
    let confettiParticles = [];
    let confettiAnimId = null;

    function launchConfetti() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        confettiParticles = [];
        const colors = ['#ff5e97', '#8a5ef5', '#00d2c4', '#ffdd57', '#ff9d4d', '#7ee8fa'];
        for (let i = 0; i < 160; i++) {
            confettiParticles.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                w: Math.random() * 10 + 4,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.15,
                vy: Math.random() * 3 + 2,
                vx: (Math.random() - 0.5) * 2,
                opacity: 1,
            });
        }
        if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
        animateConfetti(0);
    }

    function animateConfetti(elapsed) {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        let alive = false;
        confettiParticles.forEach(p => {
            p.y += p.vy;
            p.x += p.vx;
            p.rotation += p.rotSpeed;
            if (p.y > confettiCanvas.height * 0.6) p.opacity -= 0.02;
            if (p.opacity > 0 && p.y < confettiCanvas.height) alive = true;
            confettiCtx.save();
            confettiCtx.globalAlpha = Math.max(0, p.opacity);
            confettiCtx.translate(p.x, p.y);
            confettiCtx.rotate(p.rotation);
            confettiCtx.fillStyle = p.color;
            confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            confettiCtx.restore();
        });
        if (alive) {
            confettiAnimId = requestAnimationFrame(() => animateConfetti(elapsed + 1));
        } else {
            confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        }
    }

    /* ==========================================
       TAB SWITCHING SYSTEM WITH CPU OPTIMIZATION
       ========================================== */
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            playClick();
            const targetTab = btn.getAttribute('data-tab');

            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const targetPanel = document.getElementById(targetTab);
            targetPanel.classList.add('active');

            if (targetTab !== 'tab-age' && ageIntervalId) {
                clearInterval(ageIntervalId);
                ageIntervalId = null;
            }

            if (targetTab === 'tab-height') {
                updateHeightComparison();
            } else if (targetTab === 'tab-age') {
                updateAgeComparison();
            } else if (targetTab === 'tab-zodiac') {
                updateZodiacComparison();
            } else if (targetTab === 'tab-quiz') {
                updateQuizUI();
            }
        });
    });

    /* ==========================================
       URL PARAMS SHARING
       ========================================== */
    function buildShareURL(params) {
        const url = new URL(window.location.href.split('?')[0]);
        Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
        return url.toString();
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('تم نسخ الرابط! شاركه مع من تحب 💖', 'success');
        }).catch(() => {
            showToast('تعذّر نسخ الرابط تلقائياً. يمكنك نسخه يدوياً.', 'info');
        });
    }

    function loadURLParams() {
        const p = new URLSearchParams(window.location.search);
        if (p.has('h1')) document.getElementById('h-name1').value = p.get('h1');
        if (p.has('ht1')) document.getElementById('h-height1').value = p.get('ht1');
        if (p.has('h2')) document.getElementById('h-name2').value = p.get('h2');
        if (p.has('ht2')) document.getElementById('h-height2').value = p.get('ht2');
        if (p.has('cn1')) document.getElementById('c-name1').value = p.get('cn1');
        if (p.has('cn2')) document.getElementById('c-name2').value = p.get('cn2');
        if (p.has('zn1')) document.getElementById('z-name1').value = p.get('zn1');
        if (p.has('zn2')) document.getElementById('z-name2').value = p.get('zn2');
        if (p.has('zb1')) document.getElementById('z-birth1').value = p.get('zb1');
        if (p.has('zb2')) document.getElementById('z-birth2').value = p.get('zb2');
    }
    loadURLParams();

    /* ==========================================
       AVATAR SVG TEMPLATES
       ========================================== */
    const AVATAR_SVGS = {
        boy: `
            <svg viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
                <path class="av-hair" d="M30 40c0-15 10-25 20-25s20 10 20 25c0 5-2 10-5 12V35H35v17c-3-2-5-7-5-12Z" />
                <rect x="46" y="55" width="8" height="12" rx="3" class="av-skin" />
                <circle cx="50" cy="42" r="20" class="av-skin" />
                <path class="av-hair" d="M30 38c0-10 8-18 20-18s20 8 20 18c0 2-4-2-8-3-5-1-10 2-12 0-3-2-12 1-20 3Z" />
                <circle cx="43" cy="40" r="2.5" class="av-eyes" />
                <circle cx="57" cy="40" r="2.5" class="av-eyes" />
                <circle cx="39" cy="45" r="3" class="av-blush" />
                <circle cx="61" cy="45" r="3" class="av-blush" />
                <path d="M47 47c1.5 2 4.5 2 6 0" stroke="#201a15" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <path class="av-shirt" d="M30 65h40v40H30z" rx="8" />
                <path class="av-shirt" d="M22 65h10v15H22zm46 0h10v15H68z" />
                <circle cx="27" cy="84" r="4.5" class="av-skin" />
                <circle cx="73" cy="84" r="4.5" class="av-skin" />
                <path class="av-pants" d="M33 102h34v42H33z" rx="4" />
                <rect x="47" y="105" width="6" height="38" fill="rgba(0,0,0,0.1)" />
                <rect x="30" y="142" width="14" height="8" rx="3" class="av-shoes" />
                <rect x="56" y="142" width="14" height="8" rx="3" class="av-shoes" />
            </svg>
        `,
        girl: `
            <svg viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
                <circle cx="26" cy="35" r="9" class="av-hair" />
                <circle cx="74" cy="35" r="9" class="av-hair" />
                <rect x="46" y="55" width="8" height="12" rx="3" class="av-skin" />
                <circle cx="50" cy="42" r="20" class="av-skin" />
                <path class="av-hair" d="M29 35c2-10 10-15 21-15s19 5 21 15c0 5-5-2-10-2s-8 5-11 3c-4-2-7 1-11-1-5 0-10 5-10 0Z" />
                <circle cx="43" cy="41" r="2.5" class="av-eyes" />
                <circle cx="57" cy="41" r="2.5" class="av-eyes" />
                <circle cx="38" cy="46" r="3" class="av-blush" />
                <circle cx="62" cy="46" r="3" class="av-blush" />
                <path d="M47 48c1.5 2 4.5 2 6 0" stroke="#201a15" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <path class="av-shirt" d="M32 65h36l8 38H24z" rx="6" />
                <circle cx="31" cy="70" r="5" class="av-shirt" />
                <circle cx="69" cy="70" r="5" class="av-shirt" />
                <circle cx="22" cy="85" r="4" class="av-skin" />
                <circle cx="78" cy="85" r="4" class="av-skin" />
                <rect x="38" y="103" width="6" height="38" class="av-skin" />
                <rect x="56" y="103" width="6" height="38" class="av-skin" />
                <rect x="34" y="141" width="12" height="8" rx="4" class="av-shoes" />
                <rect x="54" y="141" width="12" height="8" rx="4" class="av-shoes" />
            </svg>
        `,
        cat: `
            <svg viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
                <path d="M65 110c10-2 15-15 15-25s-5-15-10-10c-3 3-2 15-5 25" stroke="#e08da0" stroke-width="8" stroke-linecap="round" fill="none" />
                <polygon points="30 45 42 22 52 45" fill="#f0a5b5" />
                <polygon points="34 43 42 27 49 43" fill="#ffd0da" />
                <polygon points="70 45 58 22 48 45" fill="#f0a5b5" />
                <polygon points="66 43 58 27 51 43" fill="#ffd0da" />
                <rect x="32" y="80" width="36" height="60" rx="18" fill="#f0a5b5" class="av-shirt" />
                <rect x="38" y="95" width="24" height="38" rx="12" fill="#ffeaf0" />
                <rect x="46" y="70" width="8" height="15" rx="3" fill="#f0a5b5" />
                <ellipse cx="50" cy="58" rx="22" ry="18" fill="#f0a5b5" class="av-hair" />
                <circle cx="38" cy="62" r="3.5" class="av-blush" />
                <circle cx="62" cy="62" r="3.5" class="av-blush" />
                <circle cx="42" cy="56" r="2.5" class="av-eyes" />
                <circle cx="58" cy="56" r="2.5" class="av-eyes" />
                <polygon points="50 60 48 58 52 58" fill="#783c4b" />
                <path d="M47 62c1 1 2 1 3 0c1 1 2 1 3 0" stroke="#783c4b" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <line x1="24" y1="60" x2="16" y2="58" stroke="#783c4b" stroke-width="1.5" />
                <line x1="24" y1="64" x2="15" y2="65" stroke="#783c4b" stroke-width="1.5" />
                <line x1="76" y1="60" x2="84" y2="58" stroke="#783c4b" stroke-width="1.5" />
                <line x1="76" y1="64" x2="85" y2="65" stroke="#783c4b" stroke-width="1.5" />
                <circle cx="28" cy="98" r="6" fill="#ffeaf0" />
                <circle cx="72" cy="98" r="6" fill="#ffeaf0" />
                <rect x="33" y="138" width="12" height="10" rx="5" fill="#e08da0" class="av-shoes" />
                <rect x="55" y="138" width="12" height="10" rx="5" fill="#e08da0" class="av-shoes" />
            </svg>
        `
    };

    /* ==========================================
       HEIGHT COMPARATOR LOGIC
       ========================================== */
    const hName1Input = document.getElementById('h-name1');
    const hHeight1Input = document.getElementById('h-height1');
    const hName2Input = document.getElementById('h-name2');
    const hHeight2Input = document.getElementById('h-height2');
    const hCompareType = document.getElementById('h-compare-type');
    const person2InputsWrapper = document.getElementById('person2-inputs-wrapper');

    const hHairColor1 = document.getElementById('h-hair-color1');
    const hShirtColor1 = document.getElementById('h-shirt-color1');
    const hHairColor2 = document.getElementById('h-hair-color2');
    const hShirtColor2 = document.getElementById('h-shirt-color2');

    const avName1 = document.getElementById('av-name-1');
    const avName2 = document.getElementById('av-name-2');
    const avHeightLbl1 = document.getElementById('av-height-lbl-1');
    const avHeightLbl2 = document.getElementById('av-height-lbl-2');
    const avGraphic1 = document.getElementById('av-graphic-1');
    const avGraphic2 = document.getElementById('av-graphic-2');
    const avWrap1 = document.getElementById('av-wrap-1');
    const avWrap2 = document.getElementById('av-wrap-2');

    const diffIndicator = document.getElementById('diff-indicator');
    const diffValue = document.getElementById('diff-value');
    const heightFunText = document.getElementById('height-fun-text');

    const FUNNY_OBJECTS = {
        duck: { name: 'بطة مطاطية', height: 15, emoji: '🦆' },
        coffee: { name: 'كوب قهوة', height: 12, emoji: '☕' },
        soda: { name: 'علبة صودا', height: 12, emoji: '🥫' },
        penguin: { name: 'بطريق لطيف', height: 60, emoji: '🐧' },
        dino: { name: 'ديناصور تي ريكس', height: 400, emoji: '🦖' },
        burj: { name: 'برج خليفة', height: 82800, emoji: '🗼' }
    };

    function updateHeightComparison() {
        const name1 = hName1Input.value.trim() || 'الشخص الأول';
        const height1 = parseFloat(hHeight1Input.value) || 170;
        
        const compareType = hCompareType.value;
        let name2 = '';
        let height2 = 0;

        avWrap1.style.setProperty('--hair-color', hHairColor1.value);
        avWrap1.style.setProperty('--shirt-color', hShirtColor1.value);

        if (compareType === 'person2') {
            person2InputsWrapper.classList.remove('hidden');
            name2 = hName2Input.value.trim() || 'الشخص الثاني';
            height2 = parseFloat(hHeight2Input.value) || 170;

            const gender1 = document.querySelector('input[name="h-gender1"]:checked').value;
            const gender2 = document.querySelector('input[name="h-gender2"]:checked').value;

            avGraphic1.innerHTML = AVATAR_SVGS[gender1];
            avGraphic2.innerHTML = AVATAR_SVGS[gender2];

            avWrap2.style.setProperty('--hair-color', hHairColor2.value);
            avWrap2.style.setProperty('--shirt-color', hShirtColor2.value);
            
            avWrap2.classList.remove('hidden');
        } else {
            person2InputsWrapper.classList.add('hidden');
            const obj = FUNNY_OBJECTS[compareType];
            name2 = obj.name;
            height2 = obj.height;

            const gender1 = document.querySelector('input[name="h-gender1"]:checked').value;
            avGraphic1.innerHTML = AVATAR_SVGS[gender1];

            if (height2 > 100) {
                avGraphic2.innerHTML = `<span style="font-size: 5.5rem; display: block; text-align: center; line-height: 1.0; animation: scaleIn 0.3s ease-out;">${obj.emoji}</span>`;
            } else {
                const displayCount = Math.min(Math.ceil(height1 / height2), 8);
                let stackHTML = `<div class="emoji-stack-container">`;
                for (let i = 0; i < displayCount; i++) {
                    stackHTML += `<span class="stacked-emoji-item">${obj.emoji}</span>`;
                }
                stackHTML += `</div>`;
                avGraphic2.innerHTML = stackHTML;
            }
        }

        avName1.textContent = name1;
        avName2.textContent = name2;
        avHeightLbl1.textContent = `${height1} سم`;
        avHeightLbl2.textContent = `${height2} سم`;

        const maxRulerHeight = Math.max(height1, height2, 220);
        
        const marks = document.querySelectorAll('.ruler-mark');
        if (marks.length === 4) {
            marks[0].textContent = `${Math.round(maxRulerHeight * 0.8)} سم`;
            marks[1].textContent = `${Math.round(maxRulerHeight * 0.6)} سم`;
            marks[2].textContent = `${Math.round(maxRulerHeight * 0.4)} سم`;
            marks[3].textContent = `${Math.round(maxRulerHeight * 0.2)} سم`;
        }

        const pct1 = Math.min((height1 / maxRulerHeight) * 100, 100);
        const pct2 = Math.min((height2 / maxRulerHeight) * 100, 100);

        avWrap1.style.height = `${pct1}%`;
        avWrap2.style.height = `${pct2}%`;

        const diff = Math.abs(height1 - height2);
        diffValue.textContent = `${diff} سم`;

        const shortPct = Math.min(pct1, pct2);
        const tallPct = Math.max(pct1, pct2);
        const diffPct = tallPct - shortPct;

        if (diff === 0) {
            diffIndicator.style.display = 'none';
        } else {
            diffIndicator.style.display = 'block';
            diffIndicator.style.bottom = `${shortPct}%`;
            diffIndicator.style.height = `${diffPct}%`;
        }

        let funText = '';
        const tallerName = height1 > height2 ? name1 : name2;
        const shorterName = height1 > height2 ? name2 : name1;

        if (compareType === 'person2') {
            if (diff === 0) {
                funText = `أنتما متطابقان تماماً في الطول! كتوأمين متناغمين يسيران في نفس المسار الفلكي. 💫`;
            } else if (diff <= 5) {
                funText = `فرق بسيط جداً (${diff} سم)! أنتما مثل حبتي كرز متلاصقتين 🍒، لا تشعران بأي فروقات حقيقية في الوقوف معاً!`;
            } else if (diff <= 12) {
                funText = `فرق مثالي ومتناسق (${diff} سم) للمشي معاً في نزهة لطيفة متشابكي الأيدي! 🤝 تناسب رائع جداً.`;
            } else if (diff <= 20) {
                funText = `فرق لطيف ورماديات رائعة (${diff} سم)! رأس <b>${shorterName}</b> يصل تماماً لمستوى كتف <b>${tallerName}</b>، مما يجعله المكان الأمثل للاتكاء والراحة. 🤗`;
            } else if (diff <= 30) {
                funText = `فرق طول رائع ولطيف (${diff} سم)! يحتاج <b>${shorterName}</b> للوقوف قليلاً على أطراف أصابعه 🧁 ليسرق كعكة أو ينظر في عيني <b>${tallerName}</b>.`;
            } else {
                funText = `فرق طول سينمائي مدهش (${diff} سم)! يمكن لـ <b>${tallerName}</b> استخدام رأس <b>${shorterName}</b> كمسند ذراع مريح جداً عند التعب! 🧗‍♂️`;
            }
        } else {
            const obj = FUNNY_OBJECTS[compareType];
            const count = (height1 / obj.height).toFixed(1);
            funText = `هل تعلم؟ طولك (<b>${height1} سم</b>) يعادل تقريباً <b>${count}</b> من الـ <b>${obj.name} (${obj.emoji})</b> مكدسة فوق بعضها! 🎈`;
        }
        
        heightFunText.innerHTML = funText;
    }

    [hName1Input, hHeight1Input, hName2Input, hHeight2Input, hCompareType, hHairColor1, hShirtColor1, hHairColor2, hShirtColor2].forEach(elem => {
        if (elem) elem.addEventListener('input', updateHeightComparison);
    });

    document.querySelectorAll('input[name="h-gender1"], input[name="h-gender2"]').forEach(radio => {
        radio.addEventListener('change', updateHeightComparison);
    });

    updateHeightComparison();

    /* ==========================================
       AGE CALCULATOR LOGIC
       ========================================== */
    const aName1Input = document.getElementById('a-name1');
    const aBirth1Input = document.getElementById('a-birth1');
    const aTime1Input = document.getElementById('a-time1');

    const aName2Input = document.getElementById('a-name2');
    const aBirth2Input = document.getElementById('a-birth2');
    const aTime2Input = document.getElementById('a-time2');

    const ageLeaderText = document.getElementById('age-leader-text');
    const diffYearsSpan = document.getElementById('diff-years');
    const diffMonthsSpan = document.getElementById('diff-months');
    const diffDaysSpan = document.getElementById('diff-days');
    const diffHoursSpan = document.getElementById('diff-hours');
    const diffMinutesSpan = document.getElementById('diff-minutes');
    const diffSecondsSpan = document.getElementById('diff-seconds');

    const bdayPersonName1 = document.getElementById('bday-person-name1');
    const bdayPersonName2 = document.getElementById('bday-person-name2');
    const bdayTimer1 = document.getElementById('bday-timer-1');
    const bdayTimer2 = document.getElementById('bday-timer-2');

    let ageIntervalId = null;

    function getPreciseAgeDifference(date1, date2) {
        let d1 = new Date(date1);
        let d2 = new Date(date2);

        if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
            return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
        }

        if (d1 > d2) {
            let temp = d1;
            d1 = d2;
            d2 = temp;
        }

        let years = d2.getFullYear() - d1.getFullYear();
        let months = d2.getMonth() - d1.getMonth();
        let days = d2.getDate() - d1.getDate();
        let hours = d2.getHours() - d1.getHours();
        let minutes = d2.getMinutes() - d1.getMinutes();
        let seconds = d2.getSeconds() - d1.getSeconds();

        if (seconds < 0) {
            seconds += 60;
            minutes--;
        }
        if (minutes < 0) {
            minutes += 60;
            hours--;
        }
        if (hours < 0) {
            hours += 24;
            days--;
        }
        if (days < 0) {
            let prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
            days += prevMonth.getDate();
            months--;
        }
        if (months < 0) {
            months += 12;
            years--;
        }

        return { years, months, days, hours, minutes, seconds };
    }

    function getNextBirthdayCountdown(birthDateString, timeString) {
        const now = new Date();
        const birthDate = new Date(birthDateString);
        if (isNaN(birthDate.getTime())) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

        let nextBday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());

        if (timeString) {
            const [h, m] = timeString.split(':');
            nextBday.setHours(parseInt(h) || 0, parseInt(m) || 0, 0, 0);
        } else {
            nextBday.setHours(0, 0, 0, 0);
        }

        if (nextBday < now) {
            nextBday.setFullYear(now.getFullYear() + 1);
        }

        const diffMs = nextBday - now;
        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

        return { days, hours, minutes, seconds };
    }

    function updateAgeComparison() {
        const name1 = aName1Input.value.trim() || 'الشخص الأول';
        const name2 = aName2Input.value.trim() || 'الشخص الثاني';
        const birth1 = aBirth1Input.value;
        const birth2 = aBirth2Input.value;
        const time1 = aTime1Input.value || '00:00';
        const time2 = aTime2Input.value || '00:00';

        if (!birth1 || !birth2) {
            ageLeaderText.textContent = "الرجاء إدخال تواريخ الميلاد للبدء بالحساب.";
            return;
        }

        const fullDateStr1 = `${birth1}T${time1}`;
        const fullDateStr2 = `${birth2}T${time2}`;
        const d1 = new Date(fullDateStr1);
        const d2 = new Date(fullDateStr2);

        if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
            ageLeaderText.textContent = "الرجاء التحقق من صحة صياغة التاريخ والوقت.";
            return;
        }

        bdayPersonName1.textContent = name1;
        bdayPersonName2.textContent = name2;

        let leaderText = '';
        if (d1.getTime() === d2.getTime()) {
            leaderText = `يا للمصادفة الرائعة! <b>${name1}</b> و <b>${name2}</b> ولدا في نفس اللحظة والوقت تماماً! 🌟`;
        } else {
            const olderName = d1 < d2 ? name1 : name2;
            const youngerName = d1 < d2 ? name2 : name1;
            leaderText = `🎉 <b>${olderName}</b> هو الأكبر سناً، و <b>${youngerName}</b> هو الأصغر!`;
        }
        ageLeaderText.innerHTML = leaderText;

        if (ageIntervalId) {
            clearInterval(ageIntervalId);
            ageIntervalId = null;
        }

        function tick() {
            const diff = getPreciseAgeDifference(fullDateStr1, fullDateStr2);
            diffYearsSpan.textContent = diff.years;
            diffMonthsSpan.textContent = diff.months;
            diffDaysSpan.textContent = diff.days;
            diffHoursSpan.textContent = diff.hours;
            diffMinutesSpan.textContent = diff.minutes;
            diffSecondsSpan.textContent = diff.seconds;

            const countdown1 = getNextBirthdayCountdown(birth1, time1);
            const countdown2 = getNextBirthdayCountdown(birth2, time2);

            bdayTimer1.innerHTML = `باقي <span>${countdown1.days}</span> يوم و <span>${countdown1.hours}</span> ساعة و <span>${countdown1.minutes}</span> دقيقة و <span>${countdown1.seconds}</span> ثانية`;
            bdayTimer2.innerHTML = `باقي <span>${countdown2.days}</span> يوم و <span>${countdown2.hours}</span> ساعة و <span>${countdown2.minutes}</span> دقيقة و <span>${countdown2.seconds}</span> ثانية`;
        }

        tick();
        ageIntervalId = setInterval(tick, 1000);
    }

    [aName1Input, aBirth1Input, aTime1Input, aName2Input, aBirth2Input, aTime2Input].forEach(input => {
        input.addEventListener('input', updateAgeComparison);
    });

    updateAgeComparison();

    /* ==========================================
       NAME CHEMISTRY CALCULATOR LOGIC
       ========================================== */
    const cName1Input = document.getElementById('c-name1');
    const cName2Input = document.getElementById('c-name2');
    const btnCalcChemistry = document.getElementById('btn-calc-chemistry');
    const btnRetryChem = document.getElementById('btn-retry-chem');

    const chemIdle = document.getElementById('chem-idle');
    const chemLoading = document.getElementById('chem-loading');
    const chemResult = document.getElementById('chem-result');

    const chemPercentage = document.getElementById('chem-percentage');
    const chemProgress = document.getElementById('chem-progress');
    const chemStatus = document.getElementById('chem-status');
    const chemDesc = document.getElementById('chem-desc');

    const btnOpenCookie = document.getElementById('btn-open-cookie');
    const fortuneText = document.getElementById('fortune-text');
    const fortuneWidget = document.getElementById('fortune-widget');

    const CUTE_CHALLENGES = [
        "اصنعا كوباً من الشاي أو القهوة معاً وتحدثا عن أول انطباع بينكما! ☕",
        "تبادلا الرموز التعبيرية (Emojis) الأكثر تعبيراً عن مشاعركما الآن! 🌸",
        "اكتبا رسالة ورقية قصيرة وسرية وأخفياها في جيب الآخر ليقرأها لاحقاً! ✉️",
        "تحدي التحديق! انظرا في عيني بعضكما لمدة 30 ثانية دون أي ابتسامة! 👀",
        "شاركوا أغنية مفضلة وهادئة واستمعا إليها معاً في نفس اللحظة! 🎵",
        "التقطا صورة سيلفي مضحكة جداً وعفوية واحتفظا بها للذكرى السعيدة! 📸",
        "اذكرا ثلاثة أشياء ممتعة ولطيفة تعجبكما في طباع الطرف الآخر! 💫"
    ];

    function calculateHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash);
    }

    btnCalcChemistry.addEventListener('click', () => {
        playClick();
        const name1 = cName1Input.value.trim().toLowerCase();
        const name2 = cName2Input.value.trim().toLowerCase();

        if (!name1 || !name2) {
            showToast('الرجاء إدخال الاسمين أولاً لكي نحسب الكيمياء بينهما! 💫', 'error');
            return;
        }

        chemIdle.classList.add('hidden');
        chemResult.classList.add('hidden');
        chemLoading.classList.remove('hidden');

        setTimeout(() => {
            const combinedString = [name1, name2].sort().join('');
            const hash = calculateHash(combinedString);

            const minScore = 55;
            const maxScore = 99;
            const score = minScore + (hash % (maxScore - minScore + 1));

            const circumference = 251.2;
            const offset = circumference - (score / 100) * circumference;

            chemPercentage.textContent = `${score}%`;
            chemProgress.style.strokeDashoffset = offset;

            let statusText = '';
            let descText = '';

            if (score >= 90) {
                statusText = 'توافق كيميائي خارق! 🔥💖';
                descText = `طاقة اسمائكما متطابقة تماماً. هناك تفاهم روحي عميق جداً يبدو وكأنه مكتوب في النجوم. أنتما تكملان بعضكما كقطعتي أحجية مثالية.`;
            } else if (score >= 80) {
                statusText = 'انسجام كيميائي ممتاز! ✨🌸';
                descText = `لديكما كيمياء قوية جداً وطاقة دافئة تحيط بكما. التواصل سهل وسلس، وهناك دائماً مساحة للابتسامة والضحك المتبادل في علاقتكما.`;
            } else if (score >= 70) {
                statusText = 'طاقة جميلة وتوافق متزن! 🌱🍯';
                descText = `طبيعتكما متوازنة تماماً. هناك تفاهم واحترام متبادل كافٍ لبناء جسور قوية لا تهدمها الاختلافات البسيطة.`;
            } else if (score >= 60) {
                statusText = 'علاقة حيوية ومليئة بالتحدي! ⚡🥊';
                descText = `طاقة الأسماء تظهر وجود اختلافات في الطباع، ولكن هذا تحديداً ما يجعل التواصل مشوقاً! الاختلاف يضيف نكهة خاصة وعفوية للعلاقة.`;
            } else {
                statusText = 'بداية صداقة واعدة! 🌸🌾';
                descText = `أنتما تحتاجان لبعض الوقت الإضافي لفهم طباعكما المشتركة وبناء لغة تفاهم مريحة، لكن النية الطيبة موجودة دائماً!`;
            }

            chemStatus.textContent = statusText;
            chemDesc.textContent = descText;

            // Reset fortune cookie text
            fortuneText.textContent = "انقر على البسكوتة لاستخراج تحدي اليوم اللطيف معاً! 🥠";
            btnOpenCookie.classList.remove('hidden');

            chemLoading.classList.add('hidden');
            chemResult.classList.remove('hidden');
            playChime();

            if (score >= 80) launchConfetti();

        }, 2000);
    });

    // Fortune Cookie Interaction
    if (btnOpenCookie) {
        btnOpenCookie.addEventListener('click', () => {
            playClick();
            // Trigger animation
            fortuneWidget.classList.add('cookie-shake');
            fortuneWidget.addEventListener('animationend', () => {
                fortuneWidget.classList.remove('cookie-shake');
            }, { once: true });

            setTimeout(() => {
                const randIndex = Math.floor(Math.random() * CUTE_CHALLENGES.length);
                fortuneText.innerHTML = `🎉 <b>تحدي اليوم:</b> ${CUTE_CHALLENGES[randIndex]}`;
                btnOpenCookie.classList.add('hidden');
                playTone(800, 'triangle', 0.15, 0.05);
            }, 300);
        });
    }

    const btnShareChem = document.getElementById('btn-share-chem');
    if (btnShareChem) {
        btnShareChem.addEventListener('click', () => {
            playClick();
            const url = buildShareURL({
                cn1: cName1Input.value.trim(),
                cn2: cName2Input.value.trim(),
            });
            copyToClipboard(url);
        });
    }

    btnRetryChem.addEventListener('click', () => {
        playClick();
        cName1Input.value = '';
        cName2Input.value = '';
        chemResult.classList.add('hidden');
        chemIdle.classList.remove('hidden');
        chemProgress.style.strokeDashoffset = '251.2';
    });

    /* ==========================================
       ZODIAC COMPATIBILITY LOGIC
       ========================================== */
    const zName1Input = document.getElementById('z-name1');
    const zBirth1Input = document.getElementById('z-birth1');
    const zName2Input = document.getElementById('z-name2');
    const zBirth2Input = document.getElementById('z-birth2');

    const zSym1 = document.getElementById('zodiac-sym-1');
    const zNameLbl1 = document.getElementById('zodiac-name-lbl-1');
    const zElem1 = document.getElementById('zodiac-elem-1');
    const zOwner1 = document.getElementById('zodiac-owner-1');

    const zSym2 = document.getElementById('zodiac-sym-2');
    const zNameLbl2 = document.getElementById('zodiac-name-lbl-2');
    const zElem2 = document.getElementById('zodiac-elem-2');
    const zOwner2 = document.getElementById('zodiac-owner-2');

    const zScore = document.getElementById('zodiac-score');
    const zMatchTitle = document.getElementById('zodiac-match-title');
    const zMatchText = document.getElementById('zodiac-match-text');

    const ZODIACS = [
        { name: 'الجدي', symbol: '♑', element: 'ترابي 🌿', start: [12, 22], end: [1, 19] },
        { name: 'الدلو', symbol: '♒', element: 'هوائي 💨', start: [1, 20], end: [2, 18] },
        { name: 'الحوت', symbol: '♓', element: 'مائي 💧', start: [2, 19], end: [3, 20] },
        { name: 'الحمل', symbol: '♈', element: 'ناري 🔥', start: [3, 21], end: [4, 19] },
        { name: 'الثور', symbol: '♉', element: 'ترابي 🌿', start: [4, 20], end: [5, 20] },
        { name: 'الجوزاء', symbol: '♊', element: 'هوائي 💨', start: [5, 21], end: [6, 20] },
        { name: 'السرطان', symbol: '♋', element: 'مائي 💧', start: [6, 21], end: [7, 22] },
        { name: 'الأسد', symbol: '♌', element: 'ناري 🔥', start: [7, 23], end: [8, 22] },
        { name: 'العذراء', symbol: '♍', element: 'ترابي 🌿', start: [8, 23], end: [9, 22] },
        { name: 'الميزان', symbol: '♎', element: 'هوائي 💨', start: [9, 23], end: [10, 22] },
        { name: 'العقرب', symbol: '♏', element: 'مائي 💧', start: [10, 23], end: [11, 21] },
        { name: 'القوس', symbol: '♐', element: 'ناري 🔥', start: [11, 22], end: [12, 21] }
    ];

    function getZodiac(dateStr) {
        if (!dateStr) return ZODIACS[3];
        const date = new Date(dateStr);
        const month = date.getMonth() + 1;
        const day = date.getDate();

        for (let z of ZODIACS) {
            const [startM, startD] = z.start;
            const [endM, endD] = z.end;

            if (startM > endM) {
                if ((month === startM && day >= startD) || (month === endM && day <= endD) || (month < endM) || (month > startM)) {
                    return z;
                }
            } else {
                if ((month === startM && day >= startD) || (month === endM && day <= endD)) {
                    return z;
                }
            }
        }
        return ZODIACS[0];
    }

    function getElementCompatibility(elem1, elem2) {
        const e1 = elem1.split(' ')[0];
        const e2 = elem2.split(' ')[0];

        if (e1 === e2) return { score: 92, text: 'نفس الطبيعة تجعل التفاهم تلقائياً وسريعاً جداً!' };

        const combinations = {
            'ناري': {
                'هوائي': { score: 95, text: 'الهواء يغذي النار! علاقة ملهمة جداً ومليئة بالحماس والنشاط المشترك.' },
                'مائي': { score: 58, text: 'الماء يطفئ النار! هناك انجذاب كبير لكن الاختلافات تتطلب الصبر والتنازل.' },
                'ترابي': { score: 72, text: 'النار تدفئ التربة والتربة تحتضن النار. علاقة مستقرة تحتاج لجهد خفيف للانسجام.' }
            },
            'مائي': {
                'ترابي': { score: 96, text: 'الماء يروي الأرض! علاقة مثالية ومنسجمة جداً قائمة على الأمان والدعم المتبادل.' },
                'هوائي': { score: 62, text: 'أمواج المياه وحرية الهواء! علاقة غير متوقعة تحتاج لتواصل صريح لتجنب الغموض.' },
                'ناري': { score: 58, text: 'صراع دائم وجميل بين الإحساس الجارف والشغف المشتعل. يحتاجان للتوازن.' }
            },
            'ترابي': { 'هوائي': { score: 65, text: 'العقلانية والحرية الفكرية. تفكير هادئ يتلاقى مع طموح متطاير، يحتاجان لأرضية مشتركة.' } }
        };

        if (combinations[e1] && combinations[e1][e2]) return combinations[e1][e2];
        if (combinations[e2] && combinations[e2][e1]) return combinations[e2][e1];

        return { score: 75, text: 'توازن جيد بين العاطفة والعقل. يتطلبان القليل من التفاهم والانسجام.' };
    }

    function updateZodiacComparison() {
        const name1 = zName1Input.value.trim() || 'بيبو';
        const name2 = zName2Input.value.trim() || 'زهرة';
        const birth1 = zBirth1Input.value;
        const birth2 = zBirth2Input.value;

        if (!birth1 || !birth2) {
            zMatchTitle.textContent = "الرجاء إدخال التواريخ لتمثيل الأبراض.";
            zMatchText.textContent = "ستظهر هنا نتائج المقارنة والتوافق الفلكي بين البرجين بعد ملء البيانات.";
            return;
        }

        const z1 = getZodiac(birth1);
        const z2 = getZodiac(birth2);

        zSym1.textContent = z1.symbol;
        zNameLbl1.textContent = `برج ${z1.name}`;
        zElem1.textContent = z1.element;
        zOwner1.textContent = name1;

        zSym2.textContent = z2.symbol;
        zNameLbl2.textContent = `برج ${z2.name}`;
        zElem2.textContent = z2.element;
        zOwner2.textContent = name2;

        const comp = getElementCompatibility(z1.element, z2.element);
        zScore.textContent = `${comp.score}%`;

        zMatchTitle.textContent = `${z1.name} و ${z2.name}: علاقة ${z1.element.split(' ')[0]} و ${z2.element.split(' ')[0]}`;

        let desc = `${comp.text} برج ${z1.name} يتميز بصفاته الفريدة التي تتفاعل مع صفات برج ${z2.name}. `;
        desc += `بينما يميل ${name1} (${z1.name}) إلى التعبير عن مشاعره بطريقة توافق عنصره الـ ${z1.element.split(' ')[0]}، `;
        desc += `فإن ${name2} (${z2.name}) يستجيب بناءً على عنصره الـ ${z2.element.split(' ')[0]}. `;
        desc += `نسبة توافقهما الفلكي هي ${comp.score}% وهي نسبة ممتازة تسمح لهما ببناء تواصل صحي وسعيد.`;

        zMatchText.textContent = desc;
    }

    updateZodiacComparison();

    /* ==========================================
       CARD EXPORT SYSTEM (CANVAS - HIGH DPI SUPPORT & AVATARS)
       ========================================== */
    function loadSvgToImage(svgString, hairColor, shirtColor, isDark) {
        return new Promise((resolve) => {
            // Modify dynamic colors in SVG string
            let processed = svgString
                .replace(/class="av-hair"/g, `class="av-hair" fill="${hairColor}"`)
                .replace(/class="av-shirt"/g, `class="av-shirt" fill="${shirtColor}"`);

            if (isDark) {
                processed = processed.replace(/class="av-skin"/g, `class="av-skin" fill="#ffd0bb"`);
            }

            const svgBlob = new Blob([processed], {type: 'image/svg+xml;charset=utf-8'});
            const url = URL.createObjectURL(svgBlob);
            const img = new Image();
            img.onload = function() {
                resolve({ img, url });
            };
            img.src = url;
        });
    }

    // High-DPI Setup helper
    function getScaledCanvasCtx(width, height) {
        const canvas = document.createElement('canvas');
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        return { canvas, ctx };
    }

    async function exportCard(title, subtitle, mainResult, secondaryResult, descText, optAvatars = null) {
        // High resolution sizing
        const width = 800;
        const height = 900;
        const { canvas, ctx } = getScaledCanvasCtx(width, height);

        const isDark = document.body.classList.contains('dark-theme');

        // Background
        const grad = ctx.createLinearGradient(0, 0, width, height);
        if (isDark) {
            grad.addColorStop(0, '#100a1c');
            grad.addColorStop(0.5, '#150d26');
            grad.addColorStop(1, '#08060d');
        } else {
            grad.addColorStop(0, '#ffeef4');
            grad.addColorStop(0.5, '#f4e8ff');
            grad.addColorStop(1, '#eaf0ff');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Glassmorphic Inner Box
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(40, 40, width - 80, height - 80);

        ctx.fillStyle = isDark ? 'rgba(28, 20, 48, 0.65)' : 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.roundRect(40, 40, width - 80, height - 80, 24);
        ctx.fill();
        ctx.stroke();

        // Branding
        ctx.fillStyle = '#ff5e97';
        ctx.font = 'bold 36px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.direction = 'rtl';
        ctx.fillText('ثُنَائِيّ 💖', width / 2, 95);

        ctx.fillStyle = isDark ? '#a499b8' : '#786b88';
        ctx.font = '500 17px Tajawal, sans-serif';
        ctx.fillText('عالم التفاعلات اللطيفة والمسلية بين القلوب', width / 2, 125);

        // Separator
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(138, 94, 245, 0.15)';
        ctx.beginPath();
        ctx.moveTo(100, 155);
        ctx.lineTo(width - 100, 155);
        ctx.stroke();

        // Title
        ctx.fillStyle = isDark ? '#ff76a9' : '#ff5e97';
        ctx.font = 'bold 34px Cairo, sans-serif';
        ctx.fillText(title, width / 2, 210);

        ctx.fillStyle = isDark ? '#e6e0f2' : '#3a2e4c';
        ctx.font = '600 22px Tajawal, sans-serif';
        ctx.fillText(subtitle, width / 2, 255);

        // Render dynamic customized avatars if provided
        if (optAvatars && optAvatars.length > 0) {
            const avY = 300;
            const avW = 120;
            const avH = 216;

            if (optAvatars.length === 2) {
                // Drawing P1 Avatar
                const p1Data = optAvatars[0];
                const p1Res = await loadSvgToImage(AVATAR_SVGS[p1Data.gender], p1Data.hair, p1Data.shirt, isDark);
                ctx.drawImage(p1Res.img, width / 2 - 160, avY, avW, avH);
                URL.revokeObjectURL(p1Res.url);

                // Drawing P2 Avatar
                const p2Data = optAvatars[1];
                if (p2Data.gender !== 'object') {
                    const p2Res = await loadSvgToImage(AVATAR_SVGS[p2Data.gender], p2Data.hair, p2Data.shirt, isDark);
                    ctx.drawImage(p2Res.img, width / 2 + 40, avY, avW, avH);
                    URL.revokeObjectURL(p2Res.url);
                } else {
                    // It is a funny object emoji
                    ctx.font = '72px Arial';
                    ctx.fillText(p2Data.emoji, width / 2 + 100, avY + 110);
                }
            } else if (optAvatars.length === 1) {
                // Single Avatar in the middle
                const p1Data = optAvatars[0];
                const p1Res = await loadSvgToImage(AVATAR_SVGS[p1Data.gender], p1Data.hair, p1Data.shirt, isDark);
                ctx.drawImage(p1Res.img, width / 2 - 60, avY, avW, avH);
                URL.revokeObjectURL(p1Res.url);
            }
        }

        // Main Result Box/Circle
        const centerX = width / 2;
        const centerY = optAvatars ? 600 : 440;
        const radius = 80;

        ctx.strokeStyle = '#8a5ef5';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = isDark ? 'rgba(157, 118, 255, 0.15)' : 'rgba(138, 94, 245, 0.08)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff5e97';
        ctx.font = 'bold 40px Cairo, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(mainResult, centerX, centerY - 10);

        ctx.fillStyle = isDark ? '#a499b8' : '#786b88';
        ctx.font = '700 16px Tajawal, sans-serif';
        ctx.fillText(secondaryResult, centerX, centerY + 25);
        ctx.textBaseline = 'alphabetic';

        // Description Box
        const descBoxY = optAvatars ? 710 : 560;
        ctx.fillStyle = isDark ? 'rgba(255, 118, 169, 0.06)' : 'rgba(255, 94, 151, 0.04)';
        ctx.strokeStyle = '#ff5e97';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(80, descBoxY, width - 160, 130, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isDark ? '#e6e0f2' : '#3a2e4c';
        ctx.font = '600 18px Tajawal, sans-serif';
        wrapText(ctx, descText, width / 2, descBoxY + 45, width - 200, 28);

        // Trigger Download
        const link = document.createElement('a');
        link.download = `${title.replace(/\s+/g, '_')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }

    function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
        const cleanText = text.replace(/<\/?[^>]+(>|$)/g, "");
        const words = cleanText.split(' ');
        let line = '';
        let currentY = y;

        for (let n = 0; n < words.length; n++) {
            let testLine = line + words[n] + ' ';
            let metrics = ctx.measureText(testLine);
            let testWidth = metrics.width;
            if (testWidth > maxWidth && n > 0) {
                ctx.direction = 'rtl';
                ctx.fillText(line, x, currentY);
                line = words[n] + ' ';
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.direction = 'rtl';
        ctx.fillText(line, x, currentY);
    }

    // Export buttons with SVG Avatar support!
    const btnExportHeight = document.getElementById('btn-export-height');
    if (btnExportHeight) {
        btnExportHeight.addEventListener('click', () => {
            playClick();
            const name1 = hName1Input.value.trim() || 'الشخص الأول';
            const compareType = hCompareType.value;
            let name2 = '';
            let subtitle = '';
            const avList = [];

            const p1Gender = document.querySelector('input[name="h-gender1"]:checked').value;
            avList.push({
                gender: p1Gender,
                hair: hHairColor1.value,
                shirt: hShirtColor1.value
            });
            
            if (compareType === 'person2') {
                name2 = hName2Input.value.trim() || 'الشخص الثاني';
                subtitle = `مقارنة الطول بين ${name1} و ${name2}`;
                
                const p2Gender = document.querySelector('input[name="h-gender2"]:checked').value;
                avList.push({
                    gender: p2Gender,
                    hair: hHairColor2.value,
                    shirt: hShirtColor2.value
                });
            } else {
                const obj = FUNNY_OBJECTS[compareType];
                name2 = obj.name;
                subtitle = `مقارنة طول ${name1} مع ${name2}`;
                avList.push({
                    gender: 'object',
                    emoji: obj.emoji
                });
            }

            const mainResult = diffValue.textContent;
            const secondaryResult = 'فرق الطول';
            const desc = heightFunText.textContent;
            exportCard('بطاقة فرق الطول 📐', subtitle, mainResult, secondaryResult, desc, avList);
        });
    }

    const btnExportChem = document.getElementById('btn-export-chem');
    if (btnExportChem) {
        btnExportChem.addEventListener('click', () => {
            playClick();
            const name1 = cName1Input.value.trim() || 'الطرف الأول';
            const name2 = cName2Input.value.trim() || 'الطرف الثاني';
            const mainResult = chemPercentage.textContent;
            const secondaryResult = chemStatus.textContent;
            const desc = chemDesc.textContent;
            exportCard('بطاقة كيمياء الأسماء 🧪', `مدى التوافق الكيميائي بين ${name1} و ${name2}`, mainResult, secondaryResult, desc);
        });
    }

    const btnExportZodiac = document.getElementById('btn-export-zodiac');
    if (btnExportZodiac) {
        btnExportZodiac.addEventListener('click', () => {
            playClick();
            const name1 = zName1Input.value.trim() || 'الشخص الأول';
            const name2 = zName2Input.value.trim() || 'الشخص الثاني';
            const z1 = getZodiac(zBirth1Input.value);
            const z2 = getZodiac(zBirth2Input.value);
            const comp = getElementCompatibility(z1.element, z2.element);
            exportCard(
                'بطاقة توافق الأبراج 🌌',
                `${name1} (${z1.symbol} ${z1.name}) و ${name2} (${z2.symbol} ${z2.name})`,
                `${comp.score}%`,
                'توافق فلكي',
                comp.text
            );
        });
    }

    const btnShareZodiac = document.getElementById('btn-share-zodiac');
    if (btnShareZodiac) {
        btnShareZodiac.addEventListener('click', () => {
            playClick();
            const url = buildShareURL({
                zn1: zName1Input.value.trim(),
                zn2: zName2Input.value.trim(),
                zb1: zBirth1Input.value,
                zb2: zBirth2Input.value,
            });
            copyToClipboard(url);
        });
    }

    const btnShareHeight = document.getElementById('btn-share-height');
    if (btnShareHeight) {
        btnShareHeight.addEventListener('click', () => {
            playClick();
            const url = buildShareURL({
                h1: hName1Input.value.trim(),
                ht1: hHeight1Input.value,
                h2: hName2Input.value.trim(),
                ht2: hHeight2Input.value,
            });
            copyToClipboard(url);
        });
    }

    /* ==========================================
       TRIVIA QUIZ GAME LOGIC
       ========================================== */
    const ALL_QUIZ_QUESTIONS = [
        {
            id: 1,
            question: "ما هي الأكلة المفضلة لدي؟",
            options: ["🍕 بيتزا وبورجر", "🍔 كبسة وشاورما", "🍣 سوشي ومأكولات بحرية", "🍝 باستا ونودلز"]
        },
        {
            id: 2,
            question: "ما هو النشاط المفضل لقضاء نهاية الأسبوع؟",
            options: ["🎬 مشاهدة أفلام بالمنزل", "🏞️ خروج وتنزّه في الطبيعة", "🎮 لعب ألعاب الفيديو", "☕ الجلوس في مقهى مع كتاب"]
        },
        {
            id: 3,
            question: "ما هي صفتي الأبرز برأيك؟",
            options: ["🧠 الذكاء والهدوء", "🎭 المرح وحب الضحك", "💖 العاطفة وطيبة القلب", "⚡ النشاط والحماس"]
        },
        {
            id: 4,
            question: "ما هو الشيء الذي يسعدني أكثر؟",
            options: ["🎁 الهدايا والمفاجآت", "🗣️ الحديث العميق", "✈️ السفر والاستكشاف", "💤 النوم والاسترخاء"]
        },
        {
            id: 5,
            question: "ما هو فصلي المفضل؟",
            options: ["❄️ الشتاء والمطر", "🌸 الربيع والزهور", "🍂 الخريف والرياح", "☀️ الصيف والبحر"]
        },
        {
            id: 6,
            question: "ما نوع الأفلام الذي أحبه أكثر؟",
            options: ["🎭 دراما وعاطفي", "😂 كوميدي ومضحك", "🚀 خيال علمي ومغامرة", "😱 رعب وإثارة"]
        },
        {
            id: 7,
            question: "ما هو حيواني المفضل؟",
            options: ["🐱 قطة", "🐶 كلب", "🐰 أرنب", "🐟 سمكة في حوض"]
        },
        {
            id: 8,
            question: "كيف أفضل قضاء يوم إجازتي المثالي؟",
            options: ["🏖️ على شاطئ البحر", "🏕️ في رحلة تخييم", "🛋️ في المنزل براحة تامة", "🏙️ استكشاف مدينة جديدة"]
        },
        {
            id: 9,
            question: "ما هو مشروبي المفضل؟",
            options: ["☕ قهوة", "🍵 شاي", "🧃 عصير طازج", "💧 ماء فقط"]
        },
        {
            id: 10,
            question: "متى أكون في أفضل حالاتي؟",
            options: ["🌅 في الصباح الباكر", "☀️ في النهار", "🌆 في المساء", "🌙 في الليل"]
        },
        {
            id: 11,
            question: "ما هو أسلوبي في التعامل مع المشاكل؟",
            options: ["🧩 أحلها بهدوء وتفكير", "💬 أتحدث عنها مع أحد", "🏃 أعمل ولا أفكر كثيراً", "😴 أنام ثم أفكر"]
        },
        {
            id: 12,
            question: "ما هو تطبيقي المفضل على الهاتف؟",
            options: ["📸 تطبيقات الصور والفيديو", "🎵 تطبيقات الموسيقى", "🎮 ألعاب", "📚 قراءة وأخبار"]
        }
    ];

    function pickRandomQuestions(count = 5) {
        const shuffled = [...ALL_QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
    }

    let quizState = 'setup';
    let player1Name = 'المُجيب';
    let player2Name = 'المُخمّن';
    let currentQuestionIndex = 0;
    let player1Answers = [];
    let player2Guesses = [];
    let correctCount = 0;
    let QUIZ_QUESTIONS = [];
    let scoreCalculated = false;

    const quizSetupCard = document.getElementById('quiz-setup-card');
    const quizGameCard = document.getElementById('quiz-game-card');
    const qName1Input = document.getElementById('q-name1');
    const qName2Input = document.getElementById('q-name2');
    
    const btnStartQuiz = document.getElementById('btn-start-quiz');
    const btnContinueGuess = document.getElementById('btn-continue-guess');
    const btnRestartQuiz = document.getElementById('btn-restart-quiz');
    const btnExportQuiz = document.getElementById('btn-export-quiz');

    const stateIdle = document.getElementById('quiz-state-idle');
    const stateQuestions = document.getElementById('quiz-state-questions');
    const stateTransition = document.getElementById('quiz-state-transition');
    const stateResult = document.getElementById('quiz-state-result');

    const quizProgressFill = document.getElementById('quiz-progress-fill');
    const questionNumberBadge = document.getElementById('question-number-badge');
    const questionText = document.getElementById('question-text');
    const questionInstructions = document.getElementById('question-instructions');
    const quizOptionsList = document.getElementById('quiz-options-list');

    const quizScoreValue = document.getElementById('quiz-score-value');
    const quizResultStatus = document.getElementById('quiz-result-status');
    const quizResultDesc = document.getElementById('quiz-result-desc');
    const quizTransitionTitle = document.getElementById('quiz-transition-title');

    function updateQuizUI() {
        [stateIdle, stateQuestions, stateTransition, stateResult].forEach(el => el.classList.add('hidden'));

        if (quizState === 'setup') {
            quizSetupCard.classList.remove('hidden');
            stateIdle.classList.remove('hidden');
            quizProgressFill.style.width = '0%';
        } else if (quizState === 'answering') {
            quizSetupCard.classList.add('hidden');
            stateQuestions.classList.remove('hidden');
            
            const pct = ((currentQuestionIndex) / (QUIZ_QUESTIONS.length * 2)) * 100;
            quizProgressFill.style.width = `${pct}%`;

            const q = QUIZ_QUESTIONS[currentQuestionIndex];
            questionNumberBadge.textContent = `سؤال ${currentQuestionIndex + 1} من ${QUIZ_QUESTIONS.length}`;
            questionText.textContent = q.question;
            questionInstructions.textContent = `أجب سراً بصدق يا ${player1Name}`;

            renderOptions(q.options, handleP1Answer);
        } else if (quizState === 'transition') {
            quizSetupCard.classList.add('hidden');
            stateTransition.classList.remove('hidden');
            quizTransitionTitle.textContent = `دور ${player2Name} الآن!`;
            
            const pct = 50;
            quizProgressFill.style.width = `${pct}%`;
        } else if (quizState === 'guessing') {
            quizSetupCard.classList.add('hidden');
            stateQuestions.classList.remove('hidden');

            const pct = 50 + ((currentQuestionIndex) / (QUIZ_QUESTIONS.length * 2)) * 100;
            quizProgressFill.style.width = `${pct}%`;

            const q = QUIZ_QUESTIONS[currentQuestionIndex];
            questionNumberBadge.textContent = `تخمين ${currentQuestionIndex + 1} من ${QUIZ_QUESTIONS.length}`;
            questionText.textContent = q.question;
            questionInstructions.textContent = `خمّن ماذا اختار ${player1Name} يا ${player2Name}؟`;

            renderOptions(q.options, handleP2Guess);
        } else if (quizState === 'result') {
            quizSetupCard.classList.add('hidden');
            stateResult.classList.remove('hidden');
            quizProgressFill.style.width = '100%';

            if (!scoreCalculated) {
                scoreCalculated = true;
                calculateScore();
                playVictoryChime();
            }
        }
    }

    function renderOptions(options, clickHandler) {
        quizOptionsList.innerHTML = '';
        options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option-btn';
            btn.innerHTML = opt;
            btn.addEventListener('click', () => {
                playClick();
                clickHandler(idx);
            });
            quizOptionsList.appendChild(btn);
        });
    }

    function handleP1Answer(selectedIdx) {
        player1Answers.push(selectedIdx);
        if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
            currentQuestionIndex++;
            updateQuizUI();
        } else {
            quizState = 'transition';
            currentQuestionIndex = 0;
            updateQuizUI();
        }
    }

    function handleP2Guess(selectedIdx) {
        player2Guesses.push(selectedIdx);
        if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
            currentQuestionIndex++;
            updateQuizUI();
        } else {
            quizState = 'result';
            updateQuizUI();
        }
    }

    function calculateScore() {
        correctCount = 0;
        for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
            if (player1Answers[i] === player2Guesses[i]) {
                correctCount++;
            }
        }

        const scorePct = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
        quizScoreValue.textContent = `${correctCount}/${QUIZ_QUESTIONS.length}`;

        let status = '';
        let desc = '';

        if (correctCount === QUIZ_QUESTIONS.length) {
            status = 'توافق كلي وانسجام روحي خارق! 🏆💖';
            desc = `أنتما متطابقان تماماً في التفكير! ${player2Name} يعرف كل شاردة وواردة عن تفضيلات وطباع ${player1Name}. علاقة استثنائية!`;
            launchConfetti();
        } else if (correctCount >= Math.ceil(QUIZ_QUESTIONS.length * 0.6)) {
            status = 'معرفة ممتازة وتوافق عالٍ! ✨👍';
            desc = `أنتما تفهمان بعضكما بشكل رائع جداً. يعرف ${player2Name} تفضيلات ${player1Name} في معظم الأمور الحياتية.`;
        } else if (correctCount >= 1) {
            status = 'بداية تفاهم وتوافق متزن! 🌱🌸';
            desc = `هناك بعض الأمور المشتركة، ولكن لا يزال أمامكما الكثير من التفاصيل اللطيفة والمفاجآت لتكتشفاها عن بعضكما!`;
        } else {
            status = 'تحتاجان للجلوس والتحدث أكثر! ☕💬';
            desc = `لم تتطابق الإجابات هذه المرة. يبدو أنكما تحتاجان لقضاء وقت أطول معاً لمشاركة تفاصيل يومياتكما وتفضيلاتكما الشخصية!`;
        }

        quizResultStatus.textContent = status;
        quizResultDesc.textContent = desc;

        const reviewList = document.getElementById('quiz-review-list');
        if (reviewList) {
            reviewList.innerHTML = '';
            QUIZ_QUESTIONS.forEach((q, i) => {
                const isCorrect = player1Answers[i] === player2Guesses[i];
                const item = document.createElement('div');
                item.className = `review-item ${isCorrect ? 'correct' : 'wrong'}`;
                item.innerHTML = `
                    <div class="review-question">${isCorrect ? '✅' : '❌'} ${q.question}</div>
                    <div class="review-answers">
                        <div class="review-answer-row p1">
                            <span class="review-label">${player1Name}</span>
                            <span>${q.options[player1Answers[i]] || '—'}</span>
                        </div>
                        <div class="review-answer-row p2">
                            <span class="review-label">${player2Name}</span>
                            <span>${q.options[player2Guesses[i]] || '—'}</span>
                        </div>
                    </div>`;
                reviewList.appendChild(item);
            });
        }
    }

    if (btnStartQuiz) {
        btnStartQuiz.addEventListener('click', () => {
            playClick();
            player1Name = qName1Input.value.trim() || 'الطرف الأول';
            player2Name = qName2Input.value.trim() || 'الطرف الثاني';

            QUIZ_QUESTIONS = pickRandomQuestions(5);

            quizState = 'answering';
            currentQuestionIndex = 0;
            player1Answers = [];
            player2Guesses = [];
            scoreCalculated = false;

            updateQuizUI();
        });
    }

    if (btnContinueGuess) {
        btnContinueGuess.addEventListener('click', () => {
            playClick();
            quizState = 'guessing';
            currentQuestionIndex = 0;
            updateQuizUI();
        });
    }

    if (btnRestartQuiz) {
        btnRestartQuiz.addEventListener('click', () => {
            playClick();
            quizState = 'setup';
            scoreCalculated = false;
            const reviewList = document.getElementById('quiz-review-list');
            if (reviewList) reviewList.innerHTML = '';
            updateQuizUI();
        });
    }

    if (btnExportQuiz) {
        btnExportQuiz.addEventListener('click', () => {
            playClick();
            const mainResult = `${correctCount}/${QUIZ_QUESTIONS.length}`;
            const secondaryResult = quizResultStatus.textContent;
            const desc = quizResultDesc.textContent;
            exportCard('بطاقة اختبار مدى التوافق 🎮', `تحدي المعرفة بين ${player1Name} و ${player2Name}`, mainResult, secondaryResult, desc);
        });
    }

    updateQuizUI();
});