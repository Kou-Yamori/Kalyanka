// --- БЕЗОПАСНАЯ ЗАГРУЗКА КАРТИНОК ---
function attachFallback(img, fallbackSrc) {
    img.onerror = function() {
        this.onerror = function() {
            this.onerror = null;
            this.src = 'svas/fon1.jpg';
        };
        this.src = fallbackSrc;
    };
}

document.querySelectorAll('.modal-room-grid img').forEach((img) => {
    const grid = img.parentElement;
    const isStandard = grid.id === 'standardGrid';
    const fallback = isStandard ? 'svas/st1.1.jpg' : 'svas/vip1.1.jpg';
    attachFallback(img, fallback);
});

// --- УНИВЕРСАЛЬНЫЙ БЕСКОНЕЧНЫЙ СЛАЙДЕР ---
class InfiniteSlider {
    constructor(track, dots, options = {}) {
        this.track = track;
        this.dots = Array.from(dots || []);
        this.total = track ? track.children.length : 0;
        this.pos = 0;
        this.animating = false;
        this.queued = 0;
        this.timer = null;
        this.animId = 0;
        this.duration = options.duration || 0.4;
        this.fallbackSrc = options.fallbackSrc || 'svas/fon1.jpg';

        if (!track || this.total === 0) return;

        Array.from(track.querySelectorAll('img')).forEach(img => {
            img.decoding = 'sync';
            attachFallback(img, this.fallbackSrc);
        });

        const firstClone = track.children[0].cloneNode(true);
        const lastClone = track.children[this.total - 1].cloneNode(true);

        [firstClone, lastClone].forEach(clone => {
            clone.onerror = null;
            attachFallback(clone, this.fallbackSrc);
        });

        track.appendChild(firstClone);
        track.insertBefore(lastClone, track.children[0]);

        track.style.transition = 'none';
        track.style.transform = 'translateX(-100%)';
        void track.offsetWidth;
        track.style.transition = `transform ${this.duration}s cubic-bezier(0.25, 1, 0.5, 1)`;

        this.updateDots(0);
    }

    setTransform(animate = true) {
        if (!this.track) return;
        if (animate) {
            this.track.style.transition = `transform ${this.duration}s cubic-bezier(0.25, 1, 0.5, 1)`;
        } else {
            this.track.style.transition = 'none';
        }
        this.track.style.transform = `translateX(-${(this.pos + 1) * 100}%)`;
        if (!animate) void this.track.offsetWidth;
    }

    updateDots(realIndex) {
        if (!this.dots.length) return;
        const normalized = ((realIndex % this.total) + this.total) % this.total;
        this.dots.forEach((dot, i) => dot.classList.toggle('active', i === normalized));
    }

    normalizePos() {
        if (this.pos >= this.total) {
            this.pos = 0;
            this.setTransform(false);
            this.setTransform(true);
        } else if (this.pos < 0) {
            this.pos = this.total - 1;
            this.setTransform(false);
            this.setTransform(true);
        }
        this.updateDots(this.pos);
    }

    finish(myAnimId) {
        if (myAnimId !== this.animId) return;
        this.animating = false;
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.normalizePos();
        if (this.queued !== 0) {
            const dir = this.queued > 0 ? 1 : -1;
            this.queued -= dir;
            this.move(dir);
        }
    }

    move(direction) {
        if (!this.track || this.total === 0) return;
        if (this.animating) {
            this.queued += direction;
            if (Math.abs(this.queued) > 3) this.queued = this.queued > 0 ? 3 : -3;
            return;
        }

        this.animating = true;
        this.pos += direction;
        this.setTransform(true);
        this.updateDots(this.pos);

        this.animId++;
        const myId = this.animId;

        const onEnd = () => {
            this.track.removeEventListener('transitionend', onEnd);
            this.finish(myId);
        };

        this.track.addEventListener('transitionend', onEnd, { once: true });
        this.timer = setTimeout(() => {
            this.track.removeEventListener('transitionend', onEnd);
            this.finish(myId);
        }, (this.duration * 1000) + 150);
    }

    goTo(index) {
        if (!this.track || this.total === 0) return;
        const target = ((index % this.total) + this.total) % this.total;

        this.queued = 0;
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }

        this.animating = true;
        this.pos = target;
        this.setTransform(true);
        this.updateDots(target);

        this.animId++;
        const myId = this.animId;

        const onEnd = () => {
            this.track.removeEventListener('transitionend', onEnd);
            this.finish(myId);
        };

        this.track.addEventListener('transitionend', onEnd, { once: true });
        this.timer = setTimeout(() => {
            this.track.removeEventListener('transitionend', onEnd);
            this.finish(myId);
        }, (this.duration * 1000) + 150);
    }

    resetToStart() {
        if (!this.track) return;
        this.animId++;
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.animating = false;
        this.queued = 0;
        this.pos = 0;
        this.setTransform(false);
        this.setTransform(true);
        this.updateDots(0);
    }
}

// --- ИНИЦИАЛИЗАЦИЯ ГЛАВНОГО СЛАЙДЕРА "О НАС" ---
const mainTrack = document.getElementById('sliderTrack');
const mainDots = document.querySelectorAll('.slider-dots .dot');
const mainSlider = new InfiniteSlider(mainTrack, mainDots, {
    duration: 0.4,
    fallbackSrc: 'svas/int1.jpg'
});

function moveSlide(direction) {
    mainSlider.move(direction);
}

function currentSlide(index) {
    mainSlider.goTo(index);
}

// --- БУРГЕР-МЕНЮ ---
const burgerBtn = document.getElementById('burgerBtn');
const dropdownMenu = document.getElementById('dropdownMenu');

if (burgerBtn && dropdownMenu) {
    burgerBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        burgerBtn.classList.toggle('active');
        dropdownMenu.classList.toggle('show');
    });
}

document.addEventListener('click', function(e) {
    if (dropdownMenu && dropdownMenu.classList.contains('show')) {
        if (!dropdownMenu.contains(e.target) && !burgerBtn.contains(e.target)) {
            burgerBtn.classList.remove('active');
            dropdownMenu.classList.remove('show');
        }
    }
});

document.querySelectorAll('.dropdown-menu a').forEach(link => {
    link.addEventListener('click', () => {
        burgerBtn.classList.remove('active');
        dropdownMenu.classList.remove('show');
    });
});

// --- МОДАЛЬНЫЕ ОКНА ---
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

window.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// --- МИНИ-СЛАЙДЕРЫ В МОДАЛКАХ ---
const modalSliders = {
    standard: {
        prefix: 'st',
        track: document.getElementById('standardPreviewTrack'),
        dots: document.querySelectorAll('#standardDots .modal-dot'),
        images: [],
        slider: null
    },
    premium: {
        prefix: 'vip',
        track: document.getElementById('premiumPreviewTrack'),
        dots: document.querySelectorAll('#premiumDots .modal-dot'),
        images: [],
        slider: null
    }
};

function initModalSlider(type) {
    const s = modalSliders[type];
    if (!s || !s.track) return;

    const origImgs = Array.from(s.track.querySelectorAll('img'));
    if (origImgs.length !== 4) return;

    s.images = origImgs;
    s.slider = new InfiniteSlider(s.track, s.dots, {
        duration: 0.4,
        fallbackSrc: `svas/${s.prefix}1.1.jpg`
    });
    s.images = Array.from(s.track.querySelectorAll('img'));
}

function moveModalSlide(type, direction) {
    const s = modalSliders[type];
    if (!s || !s.slider) return;
    s.slider.move(direction);
}

function modalSlideTo(type, index) {
    const s = modalSliders[type];
    if (!s || !s.slider) return;
    s.slider.goTo(index);
}

// --- ПУТИ К КОМНАТАМ ---
function getRoomPaths(type, roomNum) {
    const isStandard = type === 'standard';
    const ext = (isStandard && roomNum === 9) ? 'jpeg' : 'jpg';
    const prefix = isStandard ? 'st' : 'vip';
    const bust = '?v=106';
    const p = (n) => `svas/${prefix}${roomNum}.${n}.${ext}${bust}`;
    return [p(1), p(2), p(3), p(4)];
}

// --- СОХРАНЕНИЕ ВЫБРАННОЙ КОМНАТЫ ---
let selectedRoom = { type: null, num: null };

// --- ВЫБОР КОМНАТЫ ---
function selectRoom(type, roomNum, thumbEl) {
    const s = modalSliders[type];
    if (!s || !s.track || !s.slider) return;

    const grid = thumbEl.parentElement;
    grid.querySelectorAll('.room-thumb').forEach(img => img.classList.remove('selected'));
    thumbEl.classList.add('selected');

    const paths = getRoomPaths(type, roomNum);
    const globalFallback = `svas/${s.prefix}1.1.jpg`;

    if (s.images.length === 6) {
        s.images.forEach(img => { img.onerror = null; });

        s.images[0].src = paths[3];
        s.images[1].src = paths[0];
        s.images[2].src = paths[1];
        s.images[3].src = paths[2];
        s.images[4].src = paths[3];
        s.images[5].src = paths[0];

        s.images.forEach(img => {
            img.decoding = 'sync';
            img.onerror = function() {
                this.onerror = function() {
                    this.onerror = function() {
                        this.onerror = null;
                        this.src = 'svas/fon1.jpg';
                    };
                    this.src = globalFallback;
                };
                this.src = paths[0];
            };
        });
    }

    selectedRoom.type = type;
    selectedRoom.num = roomNum;

    // Жёсткий сброс слайдера на первую фотку
    s.slider.animId++;
    if (s.slider.timer) {
        clearTimeout(s.slider.timer);
        s.slider.timer = null;
    }
    s.slider.animating = false;
    s.slider.queued = 0;
    s.slider.pos = 0;
    s.slider.setTransform(false);
    s.slider.updateDots(0);
}

initModalSlider('standard');
initModalSlider('premium');

// --- ОКНО БРОНИРОВАНИЯ ---
function openBooking(tariffName) {
    document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));

    const bookingModal = document.getElementById('modal-booking');
    if (!bookingModal) return;

    bookingModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const tariffLabel = document.getElementById('bookingTariff');
    if (tariffLabel) tariffLabel.textContent = `Тариф: ${tariffName}`;

    const roomNum = selectedRoom.num || 1;

    document.getElementById('bookingRoomType').value = tariffName;
    document.getElementById('bookingRoomNum').value = roomNum;
    document.getElementById('bookingOrderId').value = 'ORD-' + Date.now();
}

// --- ФОРМА БРОНИРОВАНИЯ + ПРОВЕРКА ВРЕМЕНИ ---
const bookingForm = document.getElementById('bookingForm');

if (bookingForm) {
    const bookingFrom = document.getElementById('bookingFrom');
    const bookingTo = document.getElementById('bookingTo');

    let timeErrorEl = null;
    if (bookingFrom && bookingTo) {
        timeErrorEl = document.createElement('div');
        timeErrorEl.style.cssText = 'color: #ff6b6b; font-size: 16px; margin-top: -4px; text-align: left; display: none;';
        const timeInputs = bookingFrom.closest('.time-inputs');
        if (timeInputs) {
            timeInputs.insertAdjacentElement('afterend', timeErrorEl);
        }
    }

    function validateBookingTime() {
        if (!bookingFrom || !bookingTo) return true;

        const fromVal = bookingFrom.value;
        const toVal = bookingTo.value;

        if (!fromVal || !toVal) {
            bookingTo.setCustomValidity('');
            if (timeErrorEl) timeErrorEl.style.display = 'none';
            return true;
        }

        const [fh, fm] = fromVal.split(':').map(Number);
        const [th, tm] = toVal.split(':').map(Number);
        const fromMin = fh * 60 + fm;
        const toMin = th * 60 + tm;

        let isValid = true;
        let errorText = '';

        if (toMin === fromMin) {
            isValid = false;
            errorText = 'Время «До» не может совпадать со временем «С»';
        } else if (toMin < fromMin) {
            const duration = (toMin - fromMin + 1440) % 1440;
            const isOvernight = fromMin >= 12 * 60 && toMin <= 6 * 60 && duration <= 14 * 60;
            if (!isOvernight) {
                isValid = false;
                errorText = 'Время «До» не может быть меньше времени «С»';
            }
        }

        if (!isValid) {
            bookingTo.setCustomValidity(errorText);
            if (timeErrorEl) {
                timeErrorEl.textContent = errorText;
                timeErrorEl.style.display = 'block';
            }
            return false;
        } else {
            bookingTo.setCustomValidity('');
            if (timeErrorEl) timeErrorEl.style.display = 'none';
            return true;
        }
    }

    if (bookingFrom && bookingTo) {
        bookingFrom.addEventListener('input', validateBookingTime);
        bookingFrom.addEventListener('change', validateBookingTime);
        bookingTo.addEventListener('input', validateBookingTime);
        bookingTo.addEventListener('change', validateBookingTime);
    }

    bookingForm.addEventListener('submit', function(e) {
        if (!validateBookingTime()) {
            e.preventDefault();
            bookingTo.reportValidity();
            bookingTo.focus();
            return;
        }

        const nameInput = document.getElementById('bookingName');
        const name = nameInput ? nameInput.value : 'Гость';

        setTimeout(() => {
            alert(`Спасибо, ${name}! Ваша заявка на бронирование принята. Администратор Ксения свяжется с вами.`);
            bookingForm.reset();
            if (bookingTo) bookingTo.setCustomValidity('');
            if (timeErrorEl) timeErrorEl.style.display = 'none';

            const modal = bookingForm.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }, 500);
    });
}
