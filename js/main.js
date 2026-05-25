/* js/main.js */

// ==========================================================================
// 1. СИНТЕЗАТОР ЗВУКА НА WEB AUDIO API (Без внешних зависимостей!)
// ==========================================================================
class NoirAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  // Звук сургучной печати (глухой низкий оттиск)
  playWaxSealSound() {
    if (this.isMuted) return;
    this.init();
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.3);
    
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  // Звук тиканья карманных часов (двойной сухой щелчок)
  playTickSound() {
    if (this.isMuted) return;
    this.init();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // Звук бьющегося фарфора (солдатики)
  playCeramicBreakSound() {
    if (this.isMuted) return;
    this.init();

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1500, this.ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.4);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(2000, this.ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(this.ctx.currentTime + 0.45);
    osc2.stop(this.ctx.currentTime + 0.45);
  }

  // Звук металлического звона монет
  playCoinSound() {
    if (this.isMuted) return;
    this.init();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2500, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1800, this.ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.6);
  }
}

// Инициализация глобального звукового контроллера
window.noirAudioContext = new NoirAudioEngine();

// ==========================================================================
// 2. ГЛОБАЛЬНЫЙ РОУТЕР И ПЕРЕХОДЫ МЕЖДУ СЦЕНАМИ
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const screens = document.querySelectorAll('.screen');
  const casePages = document.querySelectorAll('.case-page');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Кнопки переходов
  const btnStart = document.getElementById('btn-start-investigation');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  
  // Часы-тикалка на полке
  let watchInterval = null;

  // Функция переключения экранов с кинематографическим GSAP переходом
  function switchScreen(targetId) {
    const activeScreen = document.querySelector('.screen.active, .case-page.active');
    const targetScreen = document.getElementById(targetId);

    if (!targetScreen || activeScreen === targetScreen) return;

    // Плавная анимация ухода старого экрана
    const tl = gsap.timeline();
    
    if (activeScreen) {
      tl.to(activeScreen, {
        opacity: 0,
        filter: "blur(15px)",
        scale: 0.95,
        duration: 0.6,
        ease: "power2.inOut",
        onComplete: () => {
          activeScreen.classList.remove('active');
          activeScreen.style.transform = '';
          activeScreen.style.filter = '';
        }
      });
    }

    // Эффектное появление нового экрана
    tl.fromTo(targetScreen, 
      { opacity: 0, filter: "blur(15px)", scale: 1.05 },
      { 
        opacity: 1, 
        filter: "blur(0px)", 
        scale: 1, 
        duration: 0.8, 
        ease: "power3.out",
        onStart: () => {
          targetScreen.classList.add('active');
          // Если заходим на полку, запускаем тиканье часов
          if (targetId === 'shelf') {
            startClockTick();
          } else {
            stopClockTick();
          }
        }
      }
    );

    // Подсветка хедера
    updateNavigation(targetId);
  }

  function updateNavigation(targetId) {
    navLinks.forEach(link => {
      if (link.getAttribute('data-target') === targetId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // Часы тикают каждую секунду
  function startClockTick() {
    if (watchInterval) return;
    watchInterval = setInterval(() => {
      window.noirAudioContext.playTickSound();
      
      // Небольшое покачивание стрелки
      const arrows = document.querySelectorAll('.prop-watch line:nth-child(3)');
      arrows.forEach(arrow => {
        gsap.to(arrow, {
          rotation: '+=6',
          transformOrigin: '50% 50%',
          duration: 0.1,
          ease: "elastic.out(1, 0.3)"
        });
      });
    }, 1000);
  }

  function stopClockTick() {
    if (watchInterval) {
      clearInterval(watchInterval);
      watchInterval = null;
    }
  }

  // Начать расследование (Landing -> Shelf)
  if (btnStart) {
    btnStart.addEventListener('click', () => {
      window.noirAudioContext.playWaxSealSound();
      switchScreen('shelf');
    });
  }

  // Клики по меню хедера
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      if (target) {
        switchScreen(target);
      }
    });
  });

  // Логотип ведет на Landing
  document.getElementById('header-logo').addEventListener('click', (e) => {
    e.preventDefault();
    switchScreen('landing');
  });

  // Клики по книгам на полке -> Открытие дел
  const bookWrappers = document.querySelectorAll('.shelf-book-wrapper');
  bookWrappers.forEach(wrapper => {
    const caseId = `case-${wrapper.getAttribute('data-case')}`;
    const openBtn = wrapper.querySelector('.book-btn');
    
    const triggerOpen = () => {
      window.noirAudioContext.playWaxSealSound();
      switchScreen(caseId);
      // Инициализируем контроллер скролла для этого дела
      new CaseController(caseId);
    };

    if (openBtn) openBtn.addEventListener('click', triggerOpen);
    wrapper.querySelector('.book').addEventListener('click', triggerOpen);
  });

  // Возврат в архив из дел (кнопки в самом низу лонгридов)
  const backArchiveButtons = document.querySelectorAll('[id^="btn-back-archive"]');
  backArchiveButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      window.noirAudioContext.playWaxSealSound();
      switchScreen('shelf');
    });
  });

  // Включение/выключение звука
  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => {
      const isMuted = !window.noirAudioContext.isMuted;
      window.noirAudioContext.isMuted = isMuted;

      const iconOn = document.getElementById('sound-icon-on');
      const iconOff = document.getElementById('sound-icon-off');

      if (isMuted) {
        iconOn.style.display = 'none';
        iconOff.style.display = 'block';
      } else {
        iconOn.style.display = 'block';
        iconOff.style.display = 'none';
        window.noirAudioContext.init();
        window.noirAudioContext.playWaxSealSound(); // Отзвук активации
      }
    });
  }

  // ==========================================================================
  // 3. ИГРОВЫЕ МЕХАНИКИ И ИНТЕРФЕЙСНЫЕ ПАЗЛЫ
  // ==========================================================================

  // --- ДЕЛО №1 (АЛИСА): ШАХМАТНЫЙ ХОД ---
  const alicePawn = document.getElementById('alice-pawn');
  const chessTarget = document.getElementById('chess-target-cell');
  
  if (alicePawn && chessTarget) {
    alicePawn.addEventListener('click', () => {
      // Плавный ход пешки вперед при помощи GSAP
      gsap.to(alicePawn, {
        y: -50,
        duration: 0.8,
        ease: "power2.inOut",
        onComplete: () => {
          alicePawn.classList.remove('highlighted');
          window.noirAudioContext.playTickSound();
          
          // Показываем скрытую записку о сатире Кэрролла
          const label = document.querySelector('.chessboard-wrapper .chess-label');
          label.innerHTML = "Разоблачение: логический тупик Римана!";
          label.style.background = "#8a1c14";
          label.style.color = "#fff";
          
          gsap.fromTo(label, { scale: 0.9 }, { scale: 1.05, yoyo: true, repeat: 1, duration: 0.2 });
        }
      });
    });
  }

  // --- ДЕЛО №1 (АЛИСА): ВЕЕР КАРТ С ВОПРОСАМИ ---
  const cards = document.querySelectorAll('#alice-card-deck .drawn-card');
  cards.forEach((card, index) => {
    card.addEventListener('click', () => {
      window.noirAudioContext.playTickSound();
      
      // Имитируем 3D-переворот карты лицом к сыщику
      gsap.to(card, {
        rotationY: 180,
        scale: 1.25,
        y: -100,
        zIndex: 50,
        duration: 0.6,
        ease: "back.out(1.2)",
        onComplete: () => {
          // Открываем модалку с вопросом
          const question = card.getAttribute('data-question');
          showModal("ВОПРОС ПО ДЕЛУ", question);
          
          // Возвращаем карту на место после закрытия модалки
          setTimeout(() => {
            gsap.to(card, {
              rotationY: 0,
              scale: 1,
              y: 0,
              zIndex: 1,
              duration: 0.6,
              ease: "power2.inOut"
            });
          }, 3000); // автовозврат через 3 сек
        }
      });
    });
  });

  // --- ДЕЛО №1 (АЛИСА): ФОТОГРАФИИ (ИНТЕРЕСНЫЕ ФАКТЫ) ---
  const alicePhotos = document.querySelectorAll('.board-photo');
  alicePhotos.forEach((photo) => {
    photo.addEventListener('click', () => {
      window.noirAudioContext.playWaxSealSound();
      const captionElement = photo.querySelector('.polaroid-caption');
      const characterName = captionElement ? captionElement.innerText : '';
      
      let fact = '';
      if (characterName.includes('АЛИСА')) {
        fact = 'Прототип Алисы — Алиса Лидделл, дочь ректора Оксфорда. В оригинале она не была блондинкой, а имела темные короткие волосы.';
      } else if (characterName.includes('ШЛЯПНИК')) {
        fact = 'Шляпник стал «безумным» из-за реальной болезни шляпников викторианской эпохи, вызванной парами ртути при обработке фетра.';
      } else if (characterName.includes('КРОЛИК')) {
        fact = 'Кролик, вечно смотрящий на часы, олицетворяет оксфордское время и строгую академическую пунктуальность, сводившую с ума студентов.';
      }
      
      showModal(`ДОСЬЕ: ${characterName}`, fact);
    });
  });

  // --- ЛОГИКА МОДАЛЬНОГО ОКНА ---
  const modalOverlay = document.getElementById('info-modal');
  const modalCloseBtn = document.getElementById('btn-close-modal');
  const modalHeader = document.getElementById('modal-header');
  const modalBody = document.getElementById('modal-body');

  function showModal(title, text) {
    if (!modalOverlay) return;
    modalHeader.innerText = title;
    modalBody.innerText = text;
    modalOverlay.classList.add('active');
  }

  function hideModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('active');
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => {
      window.noirAudioContext.playTickSound();
      hideModal();
    });
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        hideModal();
      }
    });
  }

  // --- ДЕЛО №2 (ДЕСЯТЬ НЕГРИТЯТ): СТИРАНИЕ ЦЕНЗУРЫ ---
  const redactedElements = document.querySelectorAll('.redacted-text');
  redactedElements.forEach(el => {
    el.addEventListener('click', () => {
      if (!el.classList.contains('revealed')) {
        el.classList.add('revealed');
        el.innerText = el.getAttribute('data-word');
        window.noirAudioContext.playTickSound();
      }
    });
  });

  // --- ДЕЛО №2 (ДЕСЯТЬ НЕГРИТЯТ): БИТЬЕ СОЛДАТИКОВ ---
  const soldiers = document.querySelectorAll('.soldier-figurine');
  soldiers.forEach(soldier => {
    soldier.addEventListener('click', () => {
      if (!soldier.classList.contains('broken')) {
        soldier.classList.add('broken');
        window.noirAudioContext.playCeramicBreakSound();
        
        // Встряска панели солдатиков
        gsap.fromTo('.soldiers-panel', 
          { x: -4 }, 
          { x: 4, duration: 0.05, repeat: 5, yoyo: true, onComplete: () => {
            gsap.set('.soldiers-panel', { x: 0 });
          }}
        );
      }
    });
  });

  // --- ДЕЛО №3 (ВОЛШЕБНИК ОЗ): КРУЧЕНИЕ ШЕСТЕРЕНОК И ЗАПУСК МАШИНЫ ---
  const triggerGear = document.getElementById('trigger-gear');
  const gears = document.querySelectorAll('.gear');
  const tubes = document.querySelectorAll('.plasma-tube');
  let isMachineRunning = false;

  if (triggerGear) {
    triggerGear.addEventListener('click', () => {
      isMachineRunning = !isMachineRunning;
      window.noirAudioContext.playWaxSealSound();

      gears.forEach(gear => {
        if (isMachineRunning) {
          gear.classList.add('active');
          // Раскручиваем шестеренки с разной скоростью
          gsap.to(gear, {
            rotation: "+=360",
            repeat: -1,
            duration: gear.classList.contains('gear-small') ? 2 : gear.classList.contains('gear-medium') ? 4 : 6,
            ease: "none"
          });
        } else {
          gear.classList.remove('active');
          gsap.killTweensOf(gear);
        }
      });

      tubes.forEach(tube => {
        if (isMachineRunning) {
          tube.classList.add('active');
        } else {
          tube.classList.remove('active');
        }
      });
    });
  }

  // --- ДЕЛО №3 (ВОЛШЕБНИК ОЗ): ДРАГ ЛУПЫ ---
  const lens = document.getElementById('goodwin-lens');
  const machinePanel = document.querySelector('.oz-blueprint-panel');

  if (lens && machinePanel) {
    let isDragging = false;

    lens.addEventListener('mousedown', (e) => {
      isDragging = true;
      lens.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const rect = machinePanel.getBoundingClientRect();
      const x = e.clientX - rect.left - 80; // Смещение на половину ширины лупы
      const y = e.clientY - rect.top - 80;

      // Ограничиваем движение лупы внутри панели
      const maxX = rect.width - 160;
      const maxY = rect.height - 160;

      const boundedX = Math.max(0, Math.min(x, maxX));
      const boundedY = Math.max(0, Math.min(y, maxY));

      gsap.set(lens, { left: boundedX, top: boundedY });
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      if (lens) lens.style.cursor = 'grab';
    });
  }

  // --- ДЕЛО №3 (ВОЛШЕБНИК ОЗ): ЗВОН СЕРЕБРЯНЫХ МОНЕТ ---
  const coins = document.querySelectorAll('.silver-coin');
  coins.forEach(coin => {
    coin.addEventListener('click', () => {
      window.noirAudioContext.playCoinSound();
      gsap.fromTo(coin, 
        { scale: 1, rotation: 0 }, 
        { scale: 1.25, rotation: 360, duration: 0.5, ease: "back.out(1.5)" }
      );
    });
  });
});
