// ===== Hangman Logic (script.js) =====

// ===== Game Data =====
const WORD_BANK = [
    { word: 'javascript', category: 'Programming' },
    { word: 'variable', category: 'Programming' },
    { word: 'function', category: 'Programming' },
    { word: 'closure', category: 'Programming' },
    { word: 'browser', category: 'Web' },
    { word: 'document', category: 'Web' },
    { word: 'canvas', category: 'Web' },
    { word: 'promise', category: 'Programming' },
    { word: 'asynchronous', category: 'Programming' },
    { word: 'internet', category: 'General' },
    { word: 'hangman', category: 'Games' },
    { word: 'react', category: 'Libraries' },
    { word: 'css', category: 'Web' },
    { word: 'stylesheet', category: 'Web' },
    { word: 'animation', category: 'Design' },
    { word: 'interface', category: 'Design' },
    { word: 'algorithm', category: 'Computer Science' },
    { word: 'recursion', category: 'Computer Science' },
    { word: 'component', category: 'Web' },
    { word: 'database', category: 'Tech' },
    { word: 'network', category: 'Tech' },
    { word: 'array', category: 'Programming' },
    { word: 'object', category: 'Programming' },
    { word: 'module', category: 'Programming' },
    { word: 'package', category: 'Programming' },
    { word: 'syntax', category: 'Programming' },
  ];
  
  const MAX_LIVES = 6; // matches number of hm parts
  
  // ===== Helpers =====
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  
  function sample(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
  
  function showToast(msg){
    const toast = $('#toast');
    toast.firstElementChild.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=> toast.classList.remove('show'), 1800);
  }
  
  // ===== Game State =====
  const state = {
    solution: '',
    category: '',
    revealed: new Set(),
    guessed: new Set(),
    wrong: new Set(),
    lives: MAX_LIVES,
    playing: false,
  };
  
  function pickWord(){
    const {word, category} = sample(WORD_BANK);
    state.solution = word.toLowerCase();
    state.category = category;
  }
  
  // ===== Rendering =====
  function renderWord(){
    const wrap = $('#word');
    wrap.innerHTML = '';
    for(const ch of state.solution){
      const div = document.createElement('div');
      div.className = 'letter' + (state.revealed.has(ch) || ch===' ' ? ' revealed' : '');
      div.textContent = (ch===' ')? ' ' : (state.revealed.has(ch) ? ch.toUpperCase() : '');
      wrap.appendChild(div);
    }
  }
  
  function renderStatus(){
    $('#lives').textContent = state.lives;
    $('#category').textContent = state.category || '—';
    const wrong = Array.from(state.wrong).sort().join(' ');
    $('#wrong').textContent = wrong || '—';
  }
  
  function renderBoard(){
    const parts = $$('.hm');
    const wrongCount = state.wrong.size;
    parts.forEach((el, idx)=>{
      el.classList.toggle('hidden', idx >= wrongCount);
    });
  }
  
  function renderKeyboard(){
    const kb = $('#keyboard');
    if(!kb.childElementCount){
      const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
      for(const l of letters){
        const btn = document.createElement('button');
        btn.type='button';
        btn.className='key';
        btn.textContent=l;
        btn.setAttribute('aria-label', 'letter ' + l);
        btn.addEventListener('click', ()=> guess(l));
        kb.appendChild(btn);
      }
    }
    $$('.key').forEach(btn=>{
      const l = btn.textContent;
      btn.disabled = state.guessed.has(l) || !state.playing;
      btn.classList.toggle('correct', state.revealed.has(l));
      btn.classList.toggle('wrong', state.wrong.has(l));
    });
  }
  
  function updateAll(){
    renderWord();
    renderStatus();
    renderBoard();
    renderKeyboard();
    updateResult();
  }
  
  function updateResult(){
    const res = $('#result');
    if(!state.playing){
      res.textContent = 'Press New Game to play!';
      return;
    }
    const won = hasWon();
    if(won){
      res.textContent = 'You win! 🎉';
    }else if(state.lives<=0){
      res.textContent = 'You lost. Word was: ' + state.solution.toUpperCase();
    }else{
      res.textContent = '';
    }
  }
  
  function hasWon(){
    for(const ch of state.solution){
      if(ch===' ') continue;
      if(!state.revealed.has(ch)) return false;
    }
    return true;
  }
  
  // ===== Game Logic =====
  function startGame(){
    state.revealed.clear();
    state.guessed.clear();
    state.wrong.clear();
    state.lives = MAX_LIVES;
    state.playing = true;
    pickWord();
    if(state.solution.includes('-')) state.revealed.add('-');
    updateAll();
    showToast('New game started');
  }
  
  function finishGame(win){
    state.playing = false;
    renderKeyboard();
    if(win){
      showToast('Nice! You guessed it!');
    }else{
      showToast('Out of lives – the word was: ' + state.solution.toUpperCase());
    }
  }
  
  function revealWord(){
    for(const ch of state.solution){ if(ch!==' ') state.revealed.add(ch); }
    state.playing=false; updateAll();
  }
  
  function guess(l){
    if(!state.playing) return;
    l = (l+'').toLowerCase();
    if(!/^[a-z]$/.test(l)) return;
    if(state.guessed.has(l)) return;
    state.guessed.add(l);
  
    if(state.solution.includes(l)){
      state.revealed.add(l);
      showToast('Correct!');
      if(hasWon()){
        updateAll();
        finishGame(true);
        confetti();
      }else{
        updateAll();
      }
    }else{
      state.wrong.add(l);
      state.lives = Math.max(0, state.lives-1);
      showToast('Nope: ' + l.toUpperCase());
      updateAll();
      if(state.lives===0){ finishGame(false); }
    }
  }
  
  // Tiny confetti for win
  function confetti(){
    const el = document.createElement('div');
    el.style.position='fixed'; el.style.inset='0'; el.style.pointerEvents='none'; el.style.overflow='hidden';
    document.body.appendChild(el);
    const pieces = 80;
    for(let i=0;i<pieces;i++){
      const c = document.createElement('i');
      c.style.position='absolute';
      c.style.left = Math.random()*100+'%';
      c.style.top = '-20px';
      c.style.width='8px'; c.style.height='14px';
      c.style.background = `hsl(${Math.random()*360}, 85%, 65%)`;
      c.style.transform = `rotate(${(Math.random()*40-20)}deg)`;
      c.style.borderRadius='2px';
      const duration = 1200 + Math.random()*1200;
      const delay = Math.random()*200;
      c.animate([
        { transform: c.style.transform, top: '-20px', opacity: 1 },
        { transform: 'rotate(360deg)', top: '110%', opacity: .9 }
      ], { duration, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill:'forwards' });
      el.appendChild(c);
    }
    setTimeout(()=> el.remove(), 2600);
  }
  
  // ===== Events =====
  $('#newBtn').addEventListener('click', startGame);
  $('#revealBtn').addEventListener('click', revealWord);
  $('#helpBtn').addEventListener('click', ()=> $('#helpDialog').showModal());
  
  // Keyboard input
  window.addEventListener('keydown', (e)=>{
    const k = e.key.toLowerCase();
    if(k === 'n'){ startGame(); return; }
    if(k === 'r'){ revealWord(); return; }
    if(/^[a-z]$/.test(k)) guess(k);
  });
  
  // Initialize keyboard and first render
  renderKeyboard();
  updateAll();
  