/* ==========================================================================
   Orton-Gillingham Dyslexia Literacy Studio JavaScript Application
   Multi-Modal Phonics & Literacy • Ages 8–10
   ========================================================================== */

// 1. DATA DEFINITIONS
const LESSON_DATA = {
    class1: {
        id: "class1",
        title: "Class 1: Exploring Letters Aa, Bb, Cc",
        badge: "Week 1 • Class 1",
        description: "In this class, we use visual, auditory, and kinesthetic paths to learn the short vowel Aa (/æ/) and consonants Bb (/b/) and Cc (/k/).",
        overviewAudioText: "Welcome to Class 1! Today we learn letters A, B, and C. A is a short vowel that says /æ/. B is a consonant that says /b/. C is a consonant that says /k/.",
        letters: [
            {
                char: "Aa",
                upper: "A",
                lower: "a",
                type: "Vowel",
                sound: "/æ/",
                keyword: "Apple",
                icon: "🍎",
                vocalizationText: "A... /æ/... Apple",
                phonemeAudio: "ae",
                tip: "Vowels make your mouth open wide like taking a bite of an apple!"
            },
            {
                char: "Bb",
                upper: "B",
                lower: "b",
                type: "Consonant",
                sound: "/b/",
                keyword: "Bat",
                icon: "🦇",
                vocalizationText: "B... /b/... Bat",
                phonemeAudio: "b",
                tip: "Remember: 'b' has a tall bat first, then the round ball!"
            },
            {
                char: "Cc",
                upper: "C",
                lower: "c",
                type: "Consonant",
                sound: "/k/",
                keyword: "Cat",
                icon: "🐱",
                vocalizationText: "C... /k/... Cat",
                phonemeAudio: "k",
                tip: "Curve your finger like a cat's claw to trace letter C!"
            }
        ],
        syllables: ["ab", "ba", "ac", "ca", "cab", "bac", "ad", "bad"],
        gameItems: [
            { target: "A", soundText: "Find the vowel letter A", options: ["A", "B", "C"] },
            { target: "B", soundText: "Find the consonant letter B", options: ["B", "A", "C"] },
            { target: "C", soundText: "Find the consonant letter C", options: ["C", "B", "A"] }
        ],
        dictationWords: [
            { word: "ab", targetText: "Spell the syllable ab" },
            { word: "ba", targetText: "Spell the syllable ba" },
            { word: "cab", targetText: "Spell the syllable cab" }
        ]
    },
    class2: {
        id: "class2",
        title: "Class 2: Exploring Letters Dd, Ee, Ff",
        badge: "Week 1 • Class 2",
        description: "In this class, we practice consonant Dd (/d/), short vowel Ee (/ɛ/), and consonant Ff (/f/).",
        overviewAudioText: "Welcome to Class 2! Today we learn letters D, E, and F. D says /d/. E is a short vowel saying /ɛ/. F says /f/.",
        letters: [
            {
                char: "Dd",
                upper: "D",
                lower: "d",
                type: "Consonant",
                sound: "/d/",
                keyword: "Dog",
                icon: "🐶",
                vocalizationText: "D... /d/... Dog",
                phonemeAudio: "d",
                tip: "Remember: 'd' makes the round doorknob first, then goes straight up!"
            },
            {
                char: "Ee",
                upper: "E",
                lower: "e",
                type: "Vowel",
                sound: "/ɛ/",
                keyword: "Egg",
                icon: "🥚",
                vocalizationText: "E... /ɛ/... Egg",
                phonemeAudio: "eh",
                tip: "Short E sounds like opening an eggshell: /ɛ/!"
            },
            {
                char: "Ff",
                upper: "F",
                lower: "f",
                type: "Consonant",
                sound: "/f/",
                keyword: "Fish",
                icon: "🐟",
                vocalizationText: "F... /f/... Fish",
                phonemeAudio: "f",
                tip: "Blow soft air like fish bubbles to make the /f/ sound!"
            }
        ],
        syllables: ["ed", "de", "ef", "fe", "fed", "def", "dab", "bed", "bad", "fab"],
        gameItems: [
            { target: "D", soundText: "Find the consonant letter D", options: ["D", "E", "F"] },
            { target: "E", soundText: "Find the vowel letter E", options: ["E", "D", "F"] },
            { target: "F", soundText: "Find the consonant letter F", options: ["F", "E", "D"] }
        ],
        dictationWords: [
            { word: "ed", targetText: "Spell the syllable ed" },
            { word: "fed", targetText: "Spell the word fed" },
            { word: "bed", targetText: "Spell the word bed" }
        ]
    }
};

// 2. APPLICATION STATE
let state = {
    currentClassId: "class1",
    currentStep: 1,
    selectedTracingLetter: null,
    currentSyllable: "ab",
    gameScore: 0,
    gameStreak: 0,
    currentGameIndex: 0,
    dictationCurrentIndex: 0,
    dictationEntered: [],
    canvasColor: "#2563EB",
    isDrawing: false,
    speechRate: 0.85,
    speechPitch: 1.05
};

// 3. AUDIO ENGINE (Web Speech API + Web Audio API Synthesizer)
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

// Gentle Acoustic Pentatonic Tone Generator for Kinesthetic Feedback
function playPentatonicTone(noteIndex = 0) {
    try {
        const ctx = getAudioContext();
        const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33]; // C Pentatonic
        const freq = scale[noteIndex % scale.length];

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
        console.log("Audio synth fallback", e);
    }
}

// Success Chime (C5 - E5 - G5 Pentatonic Sweep)
function playSuccessSound() {
    try {
        const ctx = getAudioContext();
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
            gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + i * 0.1);
            osc.stop(ctx.currentTime + i * 0.1 + 0.4);
        });
    } catch (e) {}
}

// Web Speech API Voice Narration Engine
function speakText(text, callback) {
    if (!('speechSynthesis' in window)) {
        alert("Speech synthesis is not supported in your browser.");
        return;
    }

    window.speechSynthesis.cancel(); // Stop ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = state.speechRate;
    utterance.pitch = state.speechPitch;

    // Pick warm natural English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
        (v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Aria') || v.name.includes('Samantha') || v.name.includes('Jenny') || v.name.includes('Guy')))
    ) || voices.find(v => v.lang.startsWith('en'));

    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }

    if (callback) {
        utterance.onend = callback;
    }

    window.speechSynthesis.speak(utterance);
}

// Mention letter strictly ONCE per play (e.g., "A... /æ/... Apple")
function speakLetterSingleVocalization(letterObj) {
    speakText(letterObj.vocalizationText);
}

// 4. DOM INITIALIZATION & EVENT LISTENERS
document.addEventListener('DOMContentLoaded', () => {
    initDyslexiaToolbar();
    initNavigation();
    initCanvasTracing();
    loadClass(state.currentClassId);

    // Pre-load Web Speech Voices
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }
});

// Dyslexia Accessibility Controls
function initDyslexiaToolbar() {
    const fontSelect = document.getElementById('fontSelect');
    const textSizeSelect = document.getElementById('textSizeSelect');
    const spacingSelect = document.getElementById('spacingSelect');
    const themeSelect = document.getElementById('themeSelect');
    const voiceSpeed = document.getElementById('voiceSpeed');
    const speedVal = document.getElementById('speedVal');
    const testVoiceBtn = document.getElementById('testVoiceBtn');

    fontSelect.addEventListener('change', (e) => {
        document.body.classList.remove('font-lexend', 'font-outfit', 'font-inter');
        document.body.classList.add(e.target.value);
    });

    textSizeSelect.addEventListener('change', (e) => {
        document.body.classList.remove('text-normal', 'text-large', 'text-xlarge');
        document.body.classList.add(e.target.value);
    });

    spacingSelect.addEventListener('change', (e) => {
        document.body.classList.remove('spacing-normal', 'spacing-wide', 'spacing-xwide');
        document.body.classList.add(e.target.value);
    });

    themeSelect.addEventListener('change', (e) => {
        document.body.classList.remove('theme-cream', 'theme-mint', 'theme-lavender', 'theme-sky', 'theme-dark');
        document.body.classList.add(e.target.value);
    });

    voiceSpeed.addEventListener('input', (e) => {
        state.speechRate = parseFloat(e.target.value);
        speedVal.textContent = state.speechRate.toFixed(2) + 'x';
    });

    testVoiceBtn.addEventListener('click', () => {
        speakText("Hello! This is a clear, pleasant voice for reading practice.");
    });

    // Listen instruction buttons
    document.addEventListener('click', (e) => {
        if (e.target.closest('.speak-inst-btn')) {
            const btn = e.target.closest('.speak-inst-btn');
            if (btn.dataset.target) {
                const targetEl = document.getElementById(btn.dataset.target);
                if (targetEl) speakText(targetEl.innerText);
            } else if (btn.dataset.text) {
                speakText(btn.dataset.text);
            }
        }
    });
}

// Navigation & Stepper Controller
function initNavigation() {
    const navClass1 = document.getElementById('navClass1');
    const navClass2 = document.getElementById('navClass2');
    const stepBtns = document.querySelectorAll('.step-btn');
    const btnReadClassHeader = document.getElementById('btnReadClassHeader');

    navClass1.addEventListener('click', () => switchClass('class1'));
    navClass2.addEventListener('click', () => switchClass('class2'));

    stepBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const stepNum = parseInt(btn.dataset.step);
            setStep(stepNum);
        });
    });

    btnReadClassHeader.addEventListener('click', () => {
        const currentData = LESSON_DATA[state.currentClassId];
        speakText(currentData.overviewAudioText);
    });

    // Modal Close
    document.getElementById('btnCloseModal').addEventListener('click', () => {
        document.getElementById('completionModal').classList.add('hidden');
    });
}

function switchClass(classId) {
    state.currentClassId = classId;
    document.getElementById('navClass1').classList.toggle('active', classId === 'class1');
    document.getElementById('navClass2').classList.toggle('active', classId === 'class2');
    loadClass(classId);
    setStep(1);
}

function setStep(stepNum) {
    state.currentStep = stepNum;
    document.querySelectorAll('.step-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.step) === stepNum);
    });

    document.querySelectorAll('.step-section').forEach((sec, idx) => {
        sec.classList.toggle('active', (idx + 1) === stepNum);
    });

    // Auto trigger step setup
    if (stepNum === 2) {
        setupTracingSection();
    } else if (stepNum === 3) {
        setupSyllableSection();
    } else if (stepNum === 4) {
        setupGameSection();
    } else if (stepNum === 5) {
        setupDictationSection();
    }
}

// 5. CLASS DATA RENDERER
function loadClass(classId) {
    const data = LESSON_DATA[classId];

    // Header info
    document.getElementById('classPill').textContent = data.badge;
    document.getElementById('classTitle').textContent = data.title;
    document.getElementById('classDesc').innerHTML = data.description;

    // Step 1: Render Letter Cards Grid
    const cardsGrid = document.getElementById('letterCardsGrid');
    cardsGrid.innerHTML = '';

    let hasBOrD = false;

    data.letters.forEach(letter => {
        if (letter.upper === 'B' || letter.upper === 'D') hasBOrD = true;

        const isVowel = letter.type === 'Vowel';
        const card = document.createElement('div');
        card.className = `letter-card ${isVowel ? 'is-vowel' : 'is-consonant'}`;
        card.innerHTML = `
            <span class="phoneme-type-tag">${letter.type}</span>
            <div class="letter-display">${letter.char}</div>
            <div class="letter-keyword-box">
                <span class="anchor-icon">${letter.icon}</span>
                <div class="anchor-info">
                    <div class="anchor-word">${letter.keyword}</div>
                    <div class="anchor-phoneme">Sound: ${letter.sound}</div>
                </div>
            </div>
            <button class="btn btn-audio btn-sm w-full">🔊 Listen (Vocalize 1x)</button>
        `;

        card.addEventListener('click', () => {
            speakLetterSingleVocalization(letter);
        });

        cardsGrid.appendChild(card);
    });

    // Toggle b/d visual confusion helper card if B or D exists in class
    const bdCard = document.getElementById('bdConfusionCard');
    if (hasBOrD) {
        bdCard.classList.remove('hidden');
    } else {
        bdCard.classList.add('hidden');
    }

    // Default Tracing selection
    state.selectedTracingLetter = data.letters[0];

    // Default Syllable selection
    state.currentSyllable = data.syllables[0];
}

// 6. STEP 2: KINESTHETIC TRACING ENGINE
function setupTracingSection() {
    const data = LESSON_DATA[state.currentClassId];
    const selectorBar = document.getElementById('tracingLetterSelector');
    selectorBar.innerHTML = '';

    data.letters.forEach(letter => {
        const btn = document.createElement('button');
        btn.className = `trace-select-btn ${state.selectedTracingLetter.char === letter.char ? 'active' : ''}`;
        btn.textContent = letter.char;
        btn.addEventListener('click', () => {
            state.selectedTracingLetter = letter;
            document.querySelectorAll('.trace-select-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateTracingCanvas();
            speakLetterSingleVocalization(letter);
        });
        selectorBar.appendChild(btn);
    });

    updateTracingCanvas();
}

function initCanvasTracing() {
    const canvas = document.getElementById('tracingCanvas');
    const ctx = canvas.getContext('2d');
    const colorDots = document.querySelectorAll('.color-dot');
    const btnClear = document.getElementById('btnClearCanvas');
    const btnPlayTraceAudio = document.getElementById('btnPlayTraceAudio');

    colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            colorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            state.canvasColor = dot.dataset.color;
        });
    });

    btnClear.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    btnPlayTraceAudio.addEventListener('click', () => {
        if (state.selectedTracingLetter) {
            speakLetterSingleVocalization(state.selectedTracingLetter);
        }
    });

    // Pointer events for Canvas Drawing
    let strokeCount = 0;

    function startDrawing(e) {
        state.isDrawing = true;
        ctx.beginPath();
        const pos = getCanvasPos(canvas, e);
        ctx.moveTo(pos.x, pos.y);
    }

    function draw(e) {
        if (!state.isDrawing) return;
        const pos = getCanvasPos(canvas, e);
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = state.canvasColor;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        strokeCount++;
        if (strokeCount % 12 === 0) {
            playPentatonicTone(strokeCount / 12);
        }
    }

    function stopDrawing() {
        state.isDrawing = false;
    }

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);

    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); startDrawing(e.touches[0]); });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); draw(e.touches[0]); });
    canvas.addEventListener('touchend', stopDrawing);
}

function getCanvasPos(canvas, evt) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (evt.clientX - rect.left) * (canvas.width / rect.width),
        y: (evt.clientY - rect.top) * (canvas.height / rect.height)
    };
}

function updateTracingCanvas() {
    const guideText = document.getElementById('canvasGuideText');
    const tipText = document.getElementById('tracingTipText');
    if (state.selectedTracingLetter) {
        guideText.textContent = state.selectedTracingLetter.char;
        tipText.textContent = `✨ ${state.selectedTracingLetter.tip}`;
    }
    const canvas = document.getElementById('tracingCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// 7. STEP 3: SYLLABLE BLENDING BOARD
function setupSyllableSection() {
    const data = LESSON_DATA[state.currentClassId];
    const syllableListEl = document.getElementById('syllableList');
    syllableListEl.innerHTML = '';

    data.syllables.forEach(syl => {
        const chip = document.createElement('button');
        chip.className = `syllable-chip ${state.currentSyllable === syl ? 'active' : ''}`;
        chip.textContent = syl;
        chip.addEventListener('click', () => {
            state.currentSyllable = syl;
            document.querySelectorAll('.syllable-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            renderSyllableDeck(syl);
        });
        syllableListEl.appendChild(chip);
    });

    renderSyllableDeck(state.currentSyllable || data.syllables[0]);

    // Listener for full syllable audio
    document.getElementById('btnReadSyllableInst').onclick = () => {
        speakText(state.currentSyllable);
    };

    // Blend button action
    document.getElementById('btnBlendSyllable').onclick = () => {
        blendSyllableSequentially(state.currentSyllable);
    };
}

function renderSyllableDeck(syl) {
    state.currentSyllable = syl;
    document.getElementById('currentSyllableTitle').textContent = `Syllable: ${syl}`;

    const tilesContainer = document.getElementById('soundTilesContainer');
    tilesContainer.innerHTML = '';

    const letters = syl.split('');
    const vowels = ['a', 'e', 'i', 'o', 'u'];

    letters.forEach((char, index) => {
        const isVowel = vowels.includes(char.toLowerCase());
        const tile = document.createElement('div');
        tile.className = `sound-tile ${isVowel ? 'is-vowel' : 'is-consonant'}`;
        tile.dataset.char = char;
        tile.innerHTML = `<span>${char}</span>`;

        tile.addEventListener('click', () => {
            speakLetterSoundPhoneme(char);
            tile.classList.add('speaking');
            setTimeout(() => tile.classList.remove('speaking'), 600);
        });

        tilesContainer.appendChild(tile);
    });
}

function speakLetterSoundPhoneme(char) {
    const charMap = {
        'a': 'æ sound like apple',
        'b': 'b sound',
        'c': 'k sound',
        'd': 'd sound',
        'e': 'eh sound like egg',
        'f': 'f sound'
    };
    speakText(charMap[char.toLowerCase()] || char);
}

function blendSyllableSequentially(syl) {
    const waveBox = document.getElementById('audioWaveIndicator');
    waveBox.classList.remove('hidden');

    const tiles = document.querySelectorAll('.sound-tile');
    let delay = 0;

    tiles.forEach((tile, idx) => {
        setTimeout(() => {
            tile.classList.add('speaking');
            playPentatonicTone(idx * 2);
            setTimeout(() => tile.classList.remove('speaking'), 500);
        }, delay);
        delay += 600;
    });

    setTimeout(() => {
        speakText(syl, () => {
            waveBox.classList.add('hidden');
            playSuccessSound();
        });
    }, delay);
}

// 8. STEP 4: AUDITORY DISCRIMINATION GAME
function setupGameSection() {
    const data = LESSON_DATA[state.currentClassId];
    state.currentGameIndex = 0;
    renderGameQuestion();

    document.getElementById('btnPlayGamePrompt').onclick = () => {
        const item = data.gameItems[state.currentGameIndex];
        speakText(item.soundText);
    };

    document.getElementById('btnNextQuestion').onclick = () => {
        state.currentGameIndex = (state.currentGameIndex + 1) % data.gameItems.length;
        renderGameQuestion();
    };
}

function renderGameQuestion() {
    const data = LESSON_DATA[state.currentClassId];
    const item = data.gameItems[state.currentGameIndex];

    document.getElementById('gameScore').textContent = state.gameScore;
    document.getElementById('gameStreak').textContent = state.gameStreak;
    document.getElementById('gameFeedbackBox').classList.add('hidden');

    const optionsGrid = document.getElementById('gameOptionsGrid');
    optionsGrid.innerHTML = '';

    item.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'game-opt-btn';
        btn.textContent = opt;

        btn.addEventListener('click', () => {
            if (opt === item.target) {
                state.gameScore += 10;
                state.gameStreak += 1;
                playSuccessSound();
                document.getElementById('gameFeedbackBox').classList.remove('hidden');
                document.getElementById('feedbackText').textContent = `Correct! 🎉 Letter ${opt} is right!`;
                speakText(`Great job! That is letter ${opt}!`);
            } else {
                state.gameStreak = 0;
                speakText(`Try again! Listen closely to the sound.`);
            }
            document.getElementById('gameScore').textContent = state.gameScore;
            document.getElementById('gameStreak').textContent = state.gameStreak;
        });

        optionsGrid.appendChild(btn);
    });

    // Auto vocalize question
    speakText(item.soundText);
}

// 9. STEP 5: DICTATION & SYLLABLE BUILDER
function setupDictationSection() {
    const data = LESSON_DATA[state.currentClassId];
    state.dictationCurrentIndex = 0;
    renderDictationPrompt();

    document.getElementById('btnPlayDictationSound').onclick = () => {
        const currentItem = data.dictationWords[state.dictationCurrentIndex];
        speakText(currentItem.targetText);
    };

    document.getElementById('btnCheckDictation').onclick = () => {
        const currentItem = data.dictationWords[state.dictationCurrentIndex];
        const enteredWord = state.dictationEntered.join('').toLowerCase();
        const feedbackEl = document.getElementById('dictationFeedback');
        feedbackEl.classList.remove('hidden');

        if (enteredWord === currentItem.word.toLowerCase()) {
            feedbackEl.className = 'feedback-box';
            feedbackEl.innerHTML = `<h3>🎉 Correct! You spelled '${currentItem.word}'!</h3>`;
            playSuccessSound();
            speakText(`Awesome spelling! You built the syllable ${currentItem.word}!`);

            // Show Certificate Modal if completed last item
            if (state.dictationCurrentIndex === data.dictationWords.length - 1) {
                setTimeout(() => showCompletionModal(), 1500);
            } else {
                setTimeout(() => {
                    state.dictationCurrentIndex++;
                    renderDictationPrompt();
                }, 2000);
            }
        } else {
            feedbackEl.className = 'feedback-box';
            feedbackEl.style.background = '#FEE2E2';
            feedbackEl.style.borderColor = '#EF4444';
            feedbackEl.innerHTML = `<h3 style="color:#B91C1C;">Try again! Clear slots and listen again.</h3>`;
            speakText("Let's try again. Clear slots and listen to the syllable once more.");
        }
    };

    document.getElementById('btnResetDictation').onclick = () => {
        state.dictationEntered = [];
        updateDictationSlots();
    };
}

function renderDictationPrompt() {
    const data = LESSON_DATA[state.currentClassId];
    const currentItem = data.dictationWords[state.dictationCurrentIndex];
    state.dictationEntered = [];

    document.getElementById('dictationFeedback').classList.add('hidden');

    // Create slots
    const slotsRow = document.getElementById('dictationAnswerSlots');
    slotsRow.innerHTML = '';
    for (let i = 0; i < currentItem.word.length; i++) {
        const slot = document.createElement('div');
        slot.className = 'answer-slot';
        slot.id = `slot_${i}`;
        slot.textContent = '';
        slotsRow.appendChild(slot);
    }

    // Create Keyboard keys (Class letters)
    const keyboardEl = document.getElementById('tactileKeyboard');
    keyboardEl.innerHTML = '';

    data.letters.forEach(letter => {
        const keyBtn = document.createElement('button');
        keyBtn.className = 'key-btn';
        keyBtn.textContent = letter.lower;

        keyBtn.addEventListener('click', () => {
            if (state.dictationEntered.length < currentItem.word.length) {
                state.dictationEntered.push(letter.lower);
                speakLetterSoundPhoneme(letter.lower);
                updateDictationSlots();
            }
        });

        keyboardEl.appendChild(keyBtn);
    });

    speakText(currentItem.targetText);
}

function updateDictationSlots() {
    const currentItem = LESSON_DATA[state.currentClassId].dictationWords[state.dictationCurrentIndex];
    for (let i = 0; i < currentItem.word.length; i++) {
        const slot = document.getElementById(`slot_${i}`);
        if (slot) {
            slot.textContent = state.dictationEntered[i] ? state.dictationEntered[i].toUpperCase() : '';
        }
    }
}

// 10. COMPLETION MODAL & CERTIFICATE
function showCompletionModal() {
    const modal = document.getElementById('completionModal');
    const msg = document.getElementById('completionMessage');
    const certTitle = document.getElementById('certTitle');

    const className = state.currentClassId === 'class1' ? 'Class 1 (Aa, Bb, Cc)' : 'Class 2 (Dd, Ee, Ff)';
    msg.textContent = `Wonderful work! You have completed all multi-sensory activities for ${className}!`;
    certTitle.textContent = `${className} Star Reader Badge`;

    modal.classList.remove('hidden');
    playSuccessSound();
    speakText(`Congratulations! You completed all activities for ${className}! You earn a reader badge!`);
}
