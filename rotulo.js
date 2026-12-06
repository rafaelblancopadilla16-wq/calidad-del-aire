class RibbonLabel extends HTMLElement {
  static observedAttributes = ['headline', 'messages', 'speed'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.onMotionChange = () => this.updateAnimation();
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; --ink: #050505; --paper: #fff; --label-font: Arial, Helvetica, sans-serif; }
        .label { width: 100%; color: var(--ink); font-family: var(--label-font); }
        .band { position: relative; display: flex; align-items: center; box-sizing: border-box; overflow: hidden; }
        .headline { z-index: 1; width: 90%; min-height: clamp(42px, 6vw, 66px); margin: 0 auto -1px; padding: 0 clamp(28px, 8vw, 88px); background: var(--paper); clip-path: polygon(4% 0, 96% 0, 100% 100%, 0 100%); display: grid; place-items: center; box-sizing: border-box; text-align: center; font-size: clamp(15px, 2.5vw, 26px); font-weight: 800; letter-spacing: .075em; line-height: 1.15; }
        .ticker { width: 100%; min-height: clamp(42px, 6vw, 66px); background: var(--ink); color: var(--paper); clip-path: polygon(13% 0, 91% 0, 100% 100%, 0 100%); }
        .viewport { width: 74%; margin-left: 13%; overflow: hidden; white-space: nowrap; }
        .track { display: flex; width: max-content; align-items: center; animation: travel var(--duration, 18s) linear infinite; }
        .group { display: flex; flex: none; align-items: center; }
        .message { display: inline-block; padding: 0 1.6em; font-size: clamp(12px, 1.9vw, 18px); font-weight: 500; letter-spacing: .045em; }
        .dot { opacity: .5; font-size: .75em; }
        @keyframes travel { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .track { animation: none; } }
      </style>
      <div class="label">
        <div class="band"><h2 class="headline"></h2></div>
        <div class="band ticker" role="region" aria-label="Mensajes destacados"><div class="viewport"><div class="track" aria-hidden="true"></div></div></div>
      </div>`;
    this.headlineNode = this.shadowRoot.querySelector('.headline');
    this.track = this.shadowRoot.querySelector('.track');
    this.motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    this.motionQuery.addEventListener?.('change', this.onMotionChange);
    this.render();
  }

  disconnectedCallback() { this.motionQuery?.removeEventListener?.('change', this.onMotionChange); }
  attributeChangedCallback() { if (this.isConnected && this.track) this.render(); }

  render() {
    const headline = this.getAttribute('headline') || 'TU TITULAR AQUÍ';
    const messages = (this.getAttribute('messages') || 'Tu mensaje aquí|Otro mensaje|Una idea más').split('|').map(s => s.trim()).filter(Boolean);
    const duration = Math.max(6, Number(this.getAttribute('speed')) || 18);
    this.headlineNode.textContent = headline;
    const groupMarkup = messages.map((message, i) => `<span class="message">${this.escape(message)}</span>${i < messages.length - 1 ? '<span class="dot">•</span>' : ''}`).join('');
    this.track.innerHTML = `<span class="group">${groupMarkup}<span class="dot">•</span></span><span class="group">${groupMarkup}<span class="dot">•</span></span>`;
    this.track.style.setProperty('--duration', `${duration}s`);
    this.updateAnimation();
  }

  updateAnimation() { if (this.track) this.track.style.animationPlayState = this.motionQuery?.matches ? 'paused' : 'running'; }
  escape(value) { return value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
}

if (!customElements.get('ribbon-label')) customElements.define('ribbon-label', RibbonLabel);
