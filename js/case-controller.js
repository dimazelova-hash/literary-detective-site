/* js/case-controller.js */

class CaseController {
  constructor(caseId) {
    this.caseElement = document.getElementById(caseId);
    if (!this.caseElement) return;

    this.coverSection = this.caseElement.querySelector('.case-cover-section');
    this.longreadSection = this.caseElement.querySelector('.case-longread-section');
    
    this.investigateBtn = this.caseElement.querySelector('.btn-investigate-case');
    this.backToCoverBtn = this.caseElement.querySelector('.btn-back-to-cover');
    this.backToArchiveBtn = this.caseElement.querySelector('[id^="btn-back-archive"]');

    this.isScrolledDown = false;
    this.initEvents();
  }

  initEvents() {
    // Блокируем скролл на старте (пока пользователь на обложке)
    this.lockScroll();

    // Клик по кнопке «Исследовать / Разоблачить» -> опускаемся вниз
    if (this.investigateBtn) {
      this.investigateBtn.addEventListener('click', () => {
        this.scrollToLongread();
        this.playClickSound();
      });
    }

    // Клик по кнопке «Назад к обложке» -> поднимаемся вверх
    if (this.backToCoverBtn) {
      this.backToCoverBtn.addEventListener('click', () => {
        this.scrollToCover();
        this.playClickSound();
      });
    }

    // Обработка ручного скролла/колесика мыши (только если мы разрешаем переход)
    this.caseElement.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
    this.caseElement.addEventListener('touchmove', (e) => this.handleTouch(e), { passive: false });
  }

  lockScroll() {
    this.caseElement.style.overflowY = 'hidden';
    this.isScrolledDown = false;
  }

  unlockScroll() {
    this.caseElement.style.overflowY = 'auto';
    this.isScrolledDown = true;
  }

  scrollToLongread() {
    // Фирменный переход камеры вниз при помощи GSAP
    gsap.to(this.caseElement, {
      scrollTop: window.innerHeight,
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        this.unlockScroll();
        // Запускаем появление элементов лонгрида
        this.animateLongreadElements();
      }
    });

    // Легкий параллакс обложки (уезжает наверх медленнее)
    gsap.to(this.coverSection, {
      y: -window.innerHeight * 0.3,
      opacity: 0.3,
      duration: 1.2,
      ease: "power3.inOut"
    });
  }

  scrollToCover() {
    this.lockScroll();
    
    // Возвращаем камеру вверх при помощи GSAP
    gsap.to(this.caseElement, {
      scrollTop: 0,
      duration: 1.2,
      ease: "power3.inOut"
    });

    gsap.to(this.coverSection, {
      y: 0,
      opacity: 1,
      duration: 1.2,
      ease: "power3.inOut"
    });
  }

  handleWheel(e) {
    if (!this.isScrolledDown && e.deltaY > 30) {
      // Пользователь крутит колесико вниз на обложке -> переводим автоматически
      e.preventDefault();
      this.scrollToLongread();
    } else if (this.isScrolledDown && this.caseElement.scrollTop <= 5 && e.deltaY < -30) {
      // Пользователь крутит колесико вверх на самом верху лонгрида -> возвращаем на обложку
      e.preventDefault();
      this.scrollToCover();
    }
  }

  handleTouch(e) {
    // В будущем добавим поддержку свайпов на мобильных
  }

  animateLongreadElements() {
    // Анимация мягкого проявления улик при спуске
    const elements = this.longreadSection.querySelectorAll('.board-photo, .chessboard-wrapper, .cards-deck-wrapper, .interrogation-protocol, .soldiers-panel, .oz-blueprint-panel, .coins-container');
    gsap.fromTo(elements, 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: "power2.out" }
    );
  }

  playClickSound() {
    // Метод воспроизведения звука клика (сургуч)
    if (window.noirAudioContext) {
      window.noirAudioContext.playWaxSealSound();
    }
  }
}
