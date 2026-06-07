/* ==========================================
   JAVASCRIPT CORE LOGIC FOR THUNA'EE (ثنائي)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    /* ==========================================
       THEME SYSTEM (LIGHT/DARK)
       ========================================== */
    const savedTheme = localStorage.getItem('thunaee-theme') || 'light-theme';
    body.className = savedTheme;

    themeToggle.addEventListener('click', () => {
        if (body.classList.contains('light-theme')) {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('thunaee-theme', 'dark-theme');
        } else {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('thunaee-theme', 'light-theme');
        }
    });

    /* ==========================================
       TAB SWITCHING SYSTEM
       ========================================== */
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Remove active classes
            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            // Add active classes
            btn.classList.add('active');
            const targetPanel = document.getElementById(targetTab);
            targetPanel.classList.add('active');

            // Trigger updates if specific tab is opened
            if (targetTab === 'tab-height') {
                updateHeightComparison();
            } else if (targetTab === 'tab-age') {
                updateAgeComparison();
            } else if (targetTab === 'tab-zodiac') {
                updateZodiacComparison();
            }
        });
    });

    /* ==========================================
       AVATAR SVG TEMPLATES
       ========================================== */
    const AVATAR_SVGS = {
        boy: `
            <svg viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
                <!-- Hair Back -->
                <path class="av-hair" d="M30 40c0-15 10-25 20-25s20 10 20 25c0 5-2 10-5 12V35H35v17c-3-2-5-7-5-12Z" />
                <!-- Neck -->
                <rect x="46" y="55" width="8" height="12" rx="3" class="av-skin" />
                <!-- Head -->
                <circle cx="50" cy="42" r="20" class="av-skin" />
                <!-- Hair Front -->
                <path class="av-hair" d="M30 38c0-10 8-18 20-18s20 8 20 18c0 2-4-2-8-3-5-1-10 2-12 0-3-2-12 1-20 3Z" />
                <!-- Eyes -->
                <circle cx="43" cy="40" r="2.5" class="av-eyes" />
                <circle cx="57" cy="40" r="2.5" class="av-eyes" />
                <!-- Blush -->
                <circle cx="39" cy="45" r="3" class="av-blush" />
                <circle cx="61" cy="45" r="3" class="av-blush" />
                <!-- Smile -->
                <path d="M47 47c1.5 2 4.5 2 6 0" stroke="#201a15" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <!-- Shirt -->
                <path class="av-shirt" d="M30 65h40v40H30z" rx="8" />
                <!-- T-shirt sleeves -->
                <path class="av-shirt" d="M22 65h10v15H22zm46 0h10v15H68z" />
                <!-- Hands -->
                <circle cx="27" cy="84" r="4.5" class="av-skin" />
                <circle cx="73" cy="84" r="4.5" class="av-skin" />
                <!-- Pants -->
                <path class="av-pants" d="M33 102h34v42H33z" rx="4" />
                <rect x="47" y="105" width="6" height="38" fill="var(--bg-gradient)" />
                <!-- Shoes -->
                <rect x="30" y="142" width="14" height="8" rx="3" class="av-shoes" />
                <rect x="56" y="142" width="14" height="8" rx="3" class="av-shoes" />
            </svg>
        `,
        girl: `
            <svg viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
                <!-- Hair Back / Pigtails -->
                <circle cx="26" cy="35" r="9" class="av-hair" />
                <circle cx="74" cy="35" r="9" class="av-hair" />
                <!-- Neck -->
                <rect x="46" y="55" width="8" height="12" rx="3" class="av-skin" />
                <!-- Head -->
                <circle cx="50" cy="42" r="20" class="av-skin" />
                <!-- Hair Front -->
                <path class="av-hair" d="M29 35c2-10 10-15 21-15s19 5 21 15c0 5-5-2-10-2s-8 5-11 3c-4-2-7 1-11-1-5 0-10 5-10 0Z" />
                <!-- Eyes -->
                <circle cx="43" cy="41" r="2.5" class="av-eyes" />
                <circle cx="57" cy="41" r="2.5" class="av-eyes" />
                <!-- Blush -->
                <circle cx="38" cy="46" r="3" class="av-blush" />
                <circle cx="62" cy="46" r="3" class="av-blush" />
                <!-- Smile -->
                <path d="M47 48c1.5 2 4.5 2 6 0" stroke="#201a15" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <!-- Dress -->
                <path class="av-shirt" d="M32 65h36l8 38H24z" rx="6" />
                <!-- Sleeves -->
                <circle cx="31" cy="70" r="5" class="av-shirt" />
                <circle cx="69" cy="70" r="5" class="av-shirt" />
                <!-- Hands -->
                <circle cx="22" cy="85" r="4" class="av-skin" />
                <circle cx="78" cy="85" r="4" class="av-skin" />
                <!-- Legs -->
                <rect x="38" y="103" width="6" height="38" class="av-skin" />
                <rect x="56" y="103" width="6" height="38" class="av-skin" />
                <!-- Shoes -->
                <rect x="34" y="141" width="12" height="8" rx="4" class="av-shoes" />
                <rect x="54" y="141" width="12" height="8" rx="4" class="av-shoes" />
            </svg>
        `,
        cat: `
            <svg viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
                <!-- Tail -->
                <path d="M65 110c10-2 15-15 15-25s-5-15-10-10c-3 3-2 15-5 25" stroke="#e08da0" stroke-width="8" stroke-linecap="round" fill="none" />
                <!-- Ears -->
                <polygon points="30 45 42 22 52 45" fill="#f0a5b5" />
                <polygon points="34 43 42 27 49 43" fill="#ffd0da" />
                <polygon points="70 45 58 22 48 45" fill="#f0a5b5" />
                <polygon points="66 43 58 27 51 43" fill="#ffd0da" />
                <!-- Body -->
                <rect x="32" y="80" width="36" height="60" rx="18" fill="#f0a5b5" />
                <!-- Belly -->
                <rect x="38" y="95" width="24" height="38" rx="12" fill="#ffeaf0" />
                <!-- Neck -->
                <rect x="46" y="70" width="8" height="15" rx="3" fill="#f0a5b5" />
                <!-- Head -->
                <ellipse cx="50" cy="58" rx="22" ry="18" fill="#f0a5b5" />
                <!-- Inner Cheeks (Blush) -->
                <circle cx="38" cy="62" r="3.5" class="av-blush" />
                <circle cx="62" cy="62" r="3.5" class="av-blush" />
                <!-- Eyes -->
                <circle cx="42" cy="56" r="2.5" class="av-eyes" />
                <circle cx="58" cy="56" r="2.5" class="av-eyes" />
                <!-- Nose -->
                <polygon points="50 60 48 58 52 58" fill="#783c4b" />
                <!-- Mouth -->
                <path d="M47 62c1 1 2 1 3 0c1 1 2 1 3 0" stroke="#783c4b" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <!-- Whiskers -->
                <line x1="24" y1="60" x2="16" y2="58" stroke="#783c4b" stroke-width="1.5" />
                <line x1="24" y1="64" x2="15" y2="65" stroke="#783c4b" stroke-width="1.5" />
                <line x1="76" y1="60" x2="84" y2="58" stroke="#783c4b" stroke-width="1.5" />
                <line x1="76" y1="64" x2="85" y2="65" stroke="#783c4b" stroke-width="1.5" />
                <!-- Paws (Hands) -->
                <circle cx="28" cy="98" r="6" fill="#ffeaf0" />
                <circle cx="72" cy="98" r="6" fill="#ffeaf0" />
                <!-- Feet (Legs) -->
                <rect x="33" y="138" width="12" height="10" rx="5" fill="#e08da0" />
                <rect x="55" y="138" width="12" height="10" rx="5" fill="#e08da0" />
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

    function updateHeightComparison() {
        const name1 = hName1Input.value.trim() || 'الشخص الأول';
        const name2 = hName2Input.value.trim() || 'الشخص الثاني';
        const height1 = parseFloat(hHeight1Input.value) || 170;
        const height2 = parseFloat(hHeight2Input.value) || 170;

        // Get gender values
        const gender1 = document.querySelector('input[name="h-gender1"]:checked').value;
        const gender2 = document.querySelector('input[name="h-gender2"]:checked').value;

        // Render SVGs
        avGraphic1.innerHTML = AVATAR_SVGS[gender1];
        avGraphic2.innerHTML = AVATAR_SVGS[gender2];

        // Update name labels
        avName1.textContent = name1;
        avName2.textContent = name2;
        avHeightLbl1.textContent = `${height1} سم`;
        avHeightLbl2.textContent = `${height2} سم`;

        // Calculate heights percentages relative to 220cm maximum
        const maxRulerHeight = 220;
        const pct1 = Math.min((height1 / maxRulerHeight) * 100, 100);
        const pct2 = Math.min((height2 / maxRulerHeight) * 100, 100);

        // Apply heights to containers
        avWrap1.style.height = `${pct1}%`;
        avWrap2.style.height = `${pct2}%`;

        // Calculate difference
        const diff = Math.abs(height1 - height2);
        diffValue.textContent = `${diff} سم`;

        // Render the height difference line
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

        // Fun Fact Text Generator
        let funText = '';
        const tallerName = height1 > height2 ? name1 : name2;
        const shorterName = height1 > height2 ? name2 : name1;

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
        heightFunText.innerHTML = funText;
    }

    // Attach listeners to Height form inputs
    [hName1Input, hHeight1Input, hName2Input, hHeight2Input].forEach(elem => {
        elem.addEventListener('input', updateHeightComparison);
    });

    document.querySelectorAll('input[name="h-gender1"], input[name="h-gender2"]').forEach(radio => {
        radio.addEventListener('change', updateHeightComparison);
    });

    // Run first height check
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
        let nextBday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());

        if (timeString) {
            const [h, m] = timeString.split(':');
            nextBday.setHours(parseInt(h), parseInt(m), 0, 0);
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

        // Update labels
        bdayPersonName1.textContent = name1;
        bdayPersonName2.textContent = name2;

        // Determine who is older
        let leaderText = '';
        if (d1.getTime() === d2.getTime()) {
            leaderText = `يا للمصادفة الرائعة! <b>${name1}</b> و <b>${name2}</b> ولدا في نفس اللحظة والوقت تماماً! 🌟`;
        } else {
            const olderName = d1 < d2 ? name1 : name2;
            const youngerName = d1 < d2 ? name2 : name1;
            leaderText = `🎉 <b>${olderName}</b> هو الأكبر سناً، و <b>${youngerName}</b> هو الأصغر!`;
        }
        ageLeaderText.innerHTML = leaderText;

        // Clear existing interval to prevent overlapping timers
        if (ageIntervalId) clearInterval(ageIntervalId);

        // Define ticking update
        function tick() {
            // 1. Calculate static/precise difference
            const diff = getPreciseAgeDifference(fullDateStr1, fullDateStr2);
            diffYearsSpan.textContent = diff.years;
            diffMonthsSpan.textContent = diff.months;
            diffDaysSpan.textContent = diff.days;
            diffHoursSpan.textContent = diff.hours;
            diffMinutesSpan.textContent = diff.minutes;
            diffSecondsSpan.textContent = diff.seconds;

            // 2. Birthday countdowns
            const countdown1 = getNextBirthdayCountdown(birth1, time1);
            const countdown2 = getNextBirthdayCountdown(birth2, time2);

            bdayTimer1.innerHTML = `باقي <span>${countdown1.days}</span> يوم و <span>${countdown1.hours}</span> ساعة و <span>${countdown1.minutes}</span> دقيقة و <span>${countdown1.seconds}</span> ثانية`;
            bdayTimer2.innerHTML = `باقي <span>${countdown2.days}</span> يوم و <span>${countdown2.hours}</span> ساعة و <span>${countdown2.minutes}</span> دقيقة و <span>${countdown2.seconds}</span> ثانية`;
        }

        // Run initial tick and start interval
        tick();
        ageIntervalId = setInterval(tick, 1000);
    }

    [aName1Input, aBirth1Input, aTime1Input, aName2Input, aBirth2Input, aTime2Input].forEach(input => {
        input.addEventListener('input', updateAgeComparison);
    });

    // Run first calculation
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

    // Simple deterministic string hashing algorithm
    function calculateHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash);
    }

    btnCalcChemistry.addEventListener('click', () => {
        const name1 = cName1Input.value.trim().toLowerCase();
        const name2 = cName2Input.value.trim().toLowerCase();

        if (!name1 || !name2) {
            alert('الرجاء إدخال الاسمين أولاً لكي نحسب الكيمياء بينهما!');
            return;
        }

        // Transition: Idle -> Loading
        chemIdle.classList.add('hidden');
        chemResult.classList.add('hidden');
        chemLoading.classList.remove('hidden');

        // Simulate reading energy for 2 seconds
        setTimeout(() => {
            // Calculate deterministic score
            const combinedString = [name1, name2].sort().join(''); // sorted so Ahmad+Sarah = Sarah+Ahmad
            const hash = calculateHash(combinedString);

            // Map score to a lovely range (55% to 99%)
            const minScore = 55;
            const maxScore = 99;
            const score = minScore + (hash % (maxScore - minScore + 1));

            // Setup circular progress: circumference is 2 * PI * r = 2 * 3.14159 * 40 = 251.2
            const circumference = 251.2;
            const offset = circumference - (score / 100) * circumference;

            // Render percentage values
            chemPercentage.textContent = `${score}%`;

            // Trigger circular progress transition
            chemProgress.style.strokeDashoffset = offset;

            // Setup text responses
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

            // Transition: Loading -> Result
            chemLoading.classList.add('hidden');
            chemResult.classList.remove('hidden');

        }, 2000);
    });

    btnRetryChem.addEventListener('click', () => {
        // Reset inputs and state
        cName1Input.value = '';
        cName2Input.value = '';
        chemResult.classList.add('hidden');
        chemIdle.classList.remove('hidden');

        // Reset stroke offset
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
        if (!dateStr) return ZODIACS[3]; // Fallback to Aries
        const date = new Date(dateStr);
        const month = date.getMonth() + 1; // 1-12
        const day = date.getDate();

        for (let z of ZODIACS) {
            const [startM, startD] = z.start;
            const [endM, endD] = z.end;

            // Handle wrap-around for Capricorn (Dec-Jan)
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
        return ZODIACS[0]; // fallback
    }

    function getElementCompatibility(elem1, elem2) {
        const e1 = elem1.split(' ')[0];
        const e2 = elem2.split(' ')[0];

        // Same elements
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

        // Check combination
        if (combinations[e1] && combinations[e1][e2]) return combinations[e1][e2];
        if (combinations[e2] && combinations[e2][e1]) return combinations[e2][e1];

        // Default fallback
        return { score: 75, text: 'توازن جيد بين العاطفة والعقل. يتطلبان القليل من التفاهم والانسجام.' };
    }

    function updateZodiacComparison() {
        const name1 = zName1Input.value.trim() || 'بيبو';
        const name2 = zName2Input.value.trim() || 'زهرة';
        const birth1 = zBirth1Input.value;
        const birth2 = zBirth2Input.value;

        if (!birth1 || !birth2) {
            zMatchTitle.textContent = "الرجاء إدخال التواريخ لتمثيل الأبراج.";
            zMatchText.textContent = "ستظهر هنا نتائج المقارنة والتوافق الفلكي بين البرجين بعد ملء البيانات.";
            return;
        }

        const z1 = getZodiac(birth1);
        const z2 = getZodiac(birth2);

        // Update UI
        zSym1.textContent = z1.symbol;
        zNameLbl1.textContent = `برج ${z1.name}`;
        zElem1.textContent = z1.element;
        zOwner1.textContent = name1;

        zSym2.textContent = z2.symbol;
        zNameLbl2.textContent = `برج ${z2.name}`;
        zElem2.textContent = z2.element;
        zOwner2.textContent = name2;

        // Calculate compatibility
        const comp = getElementCompatibility(z1.element, z2.element);
        zScore.textContent = `${comp.score}%`;

        // Update descriptions
        zMatchTitle.textContent = `${z1.name} و ${z2.name}: علاقة ${z1.element.split(' ')[0]} و ${z2.element.split(' ')[0]}`;

        let desc = `${comp.text} برج ${z1.name} يتميز بصفاته الفريدة التي تتفاعل مع صفات برج ${z2.name}. `;
        desc += `بينما يميل ${name1} (${z1.name}) إلى التعبير عن مشاعره بطريقة توافق عنصره الـ ${z1.element.split(' ')[0]}، `;
        desc += `فإن ${name2} (${z2.name}) يستجيب بناءً على عنصره الـ ${z2.element.split(' ')[0]}. `;
        desc += `نسبة توافقهما الفلكي هي ${comp.score}% وهي نسبة ممتازة تسمح لهما ببناء تواصل صحي وسعيد.`;

        zMatchText.textContent = desc;
    }

    [zName1Input, zBirth1Input, zName2Input, zBirth2Input].forEach(input => {
        input.addEventListener('input', updateZodiacComparison);
    });

    // Run first zodiac check
    updateZodiacComparison();
});
