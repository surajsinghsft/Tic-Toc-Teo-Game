(() => {
  const boardEl = document.getElementById('board');
  let statusTurn = document.getElementById('turn');
  const statusText = document.getElementById('status');
  const restartBtn = document.getElementById('restart');
  const modeSel = document.getElementById('mode');
  const firstSel = document.getElementById('first');
  const firstWrap = document.getElementById('firstPickWrap');

  let board = Array(9).fill('');
  let current = 'S';
  let running = true;

  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  function createBoard(){
    boardEl.innerHTML = '';
    for(let i=0;i<9;i++){
      const c = document.createElement('div');
      c.className = 'cell';
      c.dataset.index = i;
      c.addEventListener('click', onCellClick);
      boardEl.appendChild(c);
    }
  }

  function onCellClick(e){
    const idx = Number(e.currentTarget.dataset.index);
    if(!running || board[idx]) return;
    playMove(idx, current);
    if(running && modeSel.value === 'cpu' && current === cpuPlayer) {
      setTimeout(cpuMove, 200);
    }
  }

  function playMove(idx, player){
    if(board[idx] || !running) return;
    board[idx] = player;
    render();
    const outcome = checkWinner(board);
    if(outcome){
      running = false;
      if(outcome.winner){
        statusText.innerHTML = `Winner: <span class="winner">${outcome.winner}</span>`;
        highlight(outcome.line);
      } else {
        statusText.textContent = 'Draw!';
      }
      return;
    }
    current = current === 'S' ? 'K' : 'S';
    statusTurn.textContent = current;
  }

  function render(){
    for(let i=0;i<9;i++){
      const cell = boardEl.children[i];
      cell.textContent = board[i];
      cell.style.opacity = board[i] ? 1 : 0.95;
    }
  }

  function checkWinner(bd){
    for(const line of wins){
      const [a,b,c] = line;
      if(bd[a] && bd[a] === bd[b] && bd[a] === bd[c]){
        return { winner: bd[a], line };
      }
    }
    if(bd.every(Boolean)) return { winner: null };
    return null;
  }

  function highlight(line){
    for(const i of line){
      boardEl.children[i].style.boxShadow =
        '0 6px 18px rgba(16,185,129,0.12) inset, 0 8px 22px rgba(16,185,129,0.06)';
      boardEl.children[i].style.transform = 'scale(1.02)';
    }
  }

  // CPU logic
  let humanPlayer = 'S', cpuPlayer = 'K';

  function cpuMove(){
    if(!running) return;
    const idx = bestMove(board, cpuPlayer);
    playMove(idx, cpuPlayer);
  }

  function bestMove(bd, player){
    if(bd.every(v=>!v) && player === 'S') return 4;
    const result = minimax(bd.slice(), player, player);
    return result.index;
  }

  function minimax(bd, player, maximizingPlayer){
    const winnerCheck = checkWinner(bd);
    if(winnerCheck){
      if(winnerCheck.winner === maximizingPlayer) return { score: 10 };
      else if(winnerCheck.winner === null) return { score: 0 };
      else return { score: -10 };
    }

    const avail = bd.map((v,i)=> v ? null : i).filter(v=>v!==null);
    let best;
    if(player === maximizingPlayer){
      best = { score: -Infinity };
      for(const i of avail){
        bd[i] = player;
        const res = minimax(bd, player === 'S' ? 'K' : 'S', maximizingPlayer);
        bd[i] = '';
        res.index = i;
        if(res.score > best.score) best = res;
      }
    } else {
      best = { score: Infinity };
      for(const i of avail){
        bd[i] = player;
        const res = minimax(bd, player === 'S' ? 'K' : 'S', maximizingPlayer);
        bd[i] = '';
        res.index = i;
        if(res.score < best.score) best = res;
      }
    }
    return best;
  }

  // Controls
  function reset(){
    board = Array(9).fill('');
    current = firstSel.value;
    humanPlayer = current;
    cpuPlayer = current === 'S' ? 'K' : 'S';
    running = true;
    statusText.innerHTML = 'Turn: <strong id="turn">' + current + '</strong>';
    statusTurn = document.getElementById('turn');
    render();
    if(modeSel.value === 'cpu' && cpuPlayer === current){
      setTimeout(cpuMove, 300);
    }
  }

  restartBtn.addEventListener('click', reset);
  modeSel.addEventListener('change', ()=>{
    firstWrap.style.display = modeSel.value === 'cpu' ? 'inline-block' : 'none';
    reset();
  });
  firstSel.addEventListener('change', ()=> reset());

  createBoard();
  reset();
})();
