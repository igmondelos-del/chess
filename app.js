const game = new Chess();
const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
let selected = null, legalTargets = [], flipped = false, lastMove = null;
const pieceCode = {w:{k:'wk',q:'wq',r:'wr',b:'wb',n:'wn',p:'wp'},b:{k:'bk',q:'bq',r:'br',b:'bb',n:'bn',p:'bp'}};
// Inline vector chessmen: crisp scalable original minimalist silhouettes.
function svgPiece(code){
 const white=code[0]==='w', type=code[1], fill=white?'#f8fafc':'#17212b', stroke=white?'#526171':'#cbd5df';
 const shapes={
 k:'<path d="M50 12V28M40 20H60"/><path d="M28 38Q50 28 72 38L67 54H33Z"/><path d="M25 60H75L82 78H18Z"/><path d="M14 84H86V92H14Z"/>',
 q:'<path d="M20 30L34 48H66L80 30L72 66H28Z"/><circle cx="20" cy="24" r="7"/><circle cx="50" cy="16" r="7"/><circle cx="80" cy="24" r="7"/><path d="M25 70H75L82 84H18Z"/><path d="M14 88H86V94H14Z"/>',
 r:'<path d="M25 20H40V30H60V20H75V42H68V66H32V42H25Z"/><path d="M24 70H76L82 84H18Z"/><path d="M14 88H86V94H14Z"/>',
 b:'<path d="M50 15C31 32 32 44 50 58C68 44 69 32 50 15Z"/><path d="M43 32L57 45"/><path d="M30 62H70L80 82H20Z"/><path d="M14 88H86V94H14Z"/>',
 n:'<path d="M27 72Q24 50 40 36L35 20L55 29Q78 42 70 70Z"/><circle cx="56" cy="39" r="3" fill="'+stroke+'"/><path d="M25 70H75L82 84H18Z"/><path d="M14 88H86V94H14Z"/>',
 p:'<circle cx="50" cy="28" r="15"/><path d="M35 46Q50 38 65 46L68 67H32Z"/><path d="M25 70H75L82 84H18Z"/><path d="M14 88H86V94H14Z"/>'
 };
 return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${shapes[type]}</g></svg>`);
}
function squareName(r,c){return 'abcdefgh'[c]+(8-r);}
function render(){
 boardEl.innerHTML='';
 const matrix=game.board();
 const rows=flipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
 const cols=flipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
 rows.forEach((r,ri)=>cols.forEach((c,ci)=>{
  const sq=squareName(r,c), piece=matrix[r][c], el=document.createElement('button');
  el.className='square '+((r+c)%2?'dark':'light');el.dataset.square=sq;el.setAttribute('aria-label',sq);
  if(selected===sq)el.classList.add('selected');
  if(lastMove&&(lastMove.from===sq||lastMove.to===sq))el.classList.add('last');
  if(legalTargets.includes(sq)){el.classList.add('legal');if(piece)el.classList.add('capture')}
  if((!flipped&&ri===7)||(flipped&&ri===7)) {const coord=document.createElement('span');coord.className='coord';coord.textContent='abcdefgh'[c];el.append(coord)}
  if(ci===0){const coord=document.createElement('span');coord.className='coord';coord.style.top='3px';coord.style.bottom='auto';coord.textContent=8-r;el.append(coord)}
  if(piece){const img=document.createElement('img');img.className='piece';img.src=svgPiece(piece.color+piece.type);img.alt=(piece.color==='w'?'Λευκό ':'Μαύρο ')+piece.type;el.append(img)}
  el.addEventListener('click',()=>onSquare(sq));
  el.addEventListener('dragover',e=>e.preventDefault());
  el.addEventListener('drop',e=>{e.preventDefault();const from=e.dataTransfer.getData('text/plain');move(from,sq)});
  if(piece){el.draggable=true;el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',sq);selected=sq;legalTargets=game.moves({square:sq,verbose:true}).map(m=>m.to);render()})}
  boardEl.append(el);
 }));
 updateStatus();renderMoves();
}
function onSquare(sq){
 const piece=game.get(sq);
 if(selected&&legalTargets.includes(sq)){move(selected,sq);return}
 if(piece&&piece.color===game.turn()){selected=sq;legalTargets=game.moves({square:sq,verbose:true}).map(m=>m.to)}
 else{selected=null;legalTargets=[]}
 render();
}
function move(from,to){
 let result;
 try{result=game.move({from,to,promotion:'q'})}catch(e){result=null}
 if(result){lastMove={from,to};selected=null;legalTargets=[];render()}else{selected=null;legalTargets=[];render()}
}
function updateStatus(){
 const turn=game.turn()==='w'?'Λευκών':'Μαύρων';
 let msg=`Σειρά των ${turn.toLowerCase()}`;
 if(game.in_checkmate())msg=`Ματ! Κερδίζουν τα ${game.turn()==='w'?'μαύρα':'λευκά'}.`;
 else if(game.in_draw())msg='Ισοπαλία!';
 else if(game.in_check())msg=`Σαχ στα ${turn}!`;
 document.getElementById('status').textContent=msg;
 document.getElementById('whiteStatus').textContent=game.turn()==='w'?'Παίζουν τώρα':'Περιμένουν';
 document.getElementById('blackStatus').textContent=game.turn()==='b'?'Παίζουν τώρα':'Περιμένουν';
 document.getElementById('whiteDot').classList.toggle('active',game.turn()==='w'&&!game.game_over());
 document.getElementById('blackDot').classList.toggle('active',game.turn()==='b'&&!game.game_over());
}
function renderMoves(){
 const history=game.history();movesEl.innerHTML='';
 if(!history.length){movesEl.innerHTML='<li class="empty">Οι κινήσεις θα εμφανιστούν εδώ.</li>';return}
 for(let i=0;i<history.length;i+=2){const li=document.createElement('li');li.textContent=`${i/2+1}. ${history[i]}${history[i+1]?'   '+history[i+1]:''}`;movesEl.append(li)}
}
function newGame(){game.reset();selected=null;legalTargets=[];lastMove=null;render()}
document.getElementById('newGame').addEventListener('click',newGame);
document.getElementById('reset').addEventListener('click',newGame);
document.getElementById('undo').addEventListener('click',()=>{game.undo();lastMove=null;selected=null;legalTargets=[];render()});
document.getElementById('flip').addEventListener('click',()=>{flipped=!flipped;render()});
render();