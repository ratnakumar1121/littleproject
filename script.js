
const notes = document.querySelectorAll('.note');
let highestZ = 15;


document.getElementById('note1').classList.add('animate-write');

// Track which notes have been moved far enough away to count as "revealed"
const notesState = {
    note1: { moved: false, next: 'note2' },
    note2: { moved: false, next: 'note3' },
    note3: { moved: false, next: 'note4' },
    note4: { moved: false, next: 'note5' },
    note5: { moved: false, next: 'note6' },
    note6: { moved: false, next: 'note7' },
    note7: { moved: false, next: 'note8' },
    note8: { moved: false, next: null }
};

const w = window.innerWidth;
const h = window.innerHeight;
const centerX = w / 2;
const centerY = h / 2;

function checkRevealState() {
    Object.keys(notesState).forEach(id => {
        if (!notesState[id].moved) {
            const el = document.getElementById(id);
            if (el) {
                const rect = el.getBoundingClientRect();
                const elCenterX = rect.left + rect.width / 2;
                const elCenterY = rect.top + rect.height / 2;
                const dist = Math.hypot(elCenterX - centerX, elCenterY - centerY);
                
                // Use a relative distance for smaller mobile screens 
                const revealDistance = Math.min(w, h) * 0.35;
                if (dist > revealDistance) {
                    notesState[id].moved = true;
                    if (notesState[id].next) {
                        document.getElementById(notesState[id].next).classList.add('animate-write');
                    }
                }
            }
        }
    });
}

notes.forEach((note) => {
    let isDragging = false;
    let offsetX, offsetY;

    // Center them initially with a slight messy stack effect
    const rx = (Math.random() - 0.5) * 40;
    const ry = (Math.random() - 0.5) * 40;
    
    note.style.left = `${(w / 2) - 140 + rx}px`;
    note.style.top  = `${(h / 2) - 140 + ry}px`;
    
    // Store the base rotation so we can return to it when dropped
    const randomRot = (Math.random() - 0.5) * 20;
    note.style.transform = `rotate(${randomRot}deg)`;
    note.dataset.rot = randomRot;

    const startDrag = (e) => {
        isDragging = true;
        
        // 2. Add the dragging class for the lifting shadow
        note.classList.add('dragging');
        
        note.style.zIndex = ++highestZ;
        
        const rect = note.getBoundingClientRect();
        
        // Support both mouse and touch events
        const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        
        offsetX = clientX - rect.left;
        offsetY = clientY - rect.top;
        
        // Slightly scale up and tilt towards the mouse when lifted
        note.style.transform = `rotate(${parseFloat(note.dataset.rot) + 5}deg) scale(1.08)`;
    };

    note.addEventListener('mousedown', startDrag);
    note.addEventListener('touchstart', (e) => {
        // Prevent default touch behavior like scrolling
        e.preventDefault();
        startDrag(e);
    }, { passive: false });

    const dragMove = (e) => {
        if (!isDragging) return;
        
        const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        
        note.style.left = `${clientX - offsetX}px`;
        note.style.top = `${clientY - offsetY}px`;
    };

    document.addEventListener('mousemove', dragMove);
    document.addEventListener('touchmove', dragMove, { passive: false });

    const dropNote = () => {
        if (isDragging) {
            isDragging = false;
            
            // Remove lifting shadow
            note.classList.remove('dragging');
            
            // Return to base rotation and normal scale
            note.style.transform = `rotate(${note.dataset.rot}deg) scale(1)`;
            
            checkReveal();
            checkRevealState();
        }
    };

    document.addEventListener('mouseup', dropNote);
    document.addEventListener('mouseleave', dropNote);
    document.addEventListener('touchend', dropNote);
    document.addEventListener('touchcancel', dropNote);
});

let fireworksTriggered = false;

function checkReveal() {
    if (fireworksTriggered) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const centerX = w / 2;
    const centerY = h / 2;

    let allTopNotesMoved = true;
    const topNotes = ['note1', 'note2', 'note3', 'note4', 'note5', 'note6', 'note7'];
    topNotes.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const rect = el.getBoundingClientRect();
            const elCenterX = rect.left + rect.width / 2;
            const elCenterY = rect.top + rect.height / 2;
            const dist = Math.hypot(elCenterX - centerX, elCenterY - centerY);
            // Use a smaller relative distance for mobile screens (e.g. 35% of smallest screen dimension)
            const revealDistance = Math.min(w, h) * 0.35;
            if (dist < revealDistance) {
                allTopNotesMoved = false; 
            }
        }
    });

    if (allTopNotesMoved) {
        fireworksTriggered = true;
        const container = document.querySelector('.fireworks-container');
        if (typeof Fireworks !== 'undefined') {
            const fireworks = new Fireworks.default(container, {
                autoresize: true,
                opacity: 0.6,
                acceleration: 1.0,
                friction: 0.94,
                gravity: 0.5,
                particles: 120,
                traceLength: 2,
                traceSpeed: 10,
                explosion: 7,
                lineStyle: 'round',
                sound: { 
                    enabled: true,
                    files: [
                        'https://fireworks.js.org/sounds/explosion0.mp3',
                        'https://fireworks.js.org/sounds/explosion1.mp3',
                        'https://fireworks.js.org/sounds/explosion2.mp3'
                    ],
                    volume: {
                        min: 30,
                        max: 70
                    }
                }
            });
            
            fireworks.start();
        }
    }
}
