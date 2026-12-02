
  var CAPACITY = 4;
  var tubes = [];          
  var level = 1;
  var moves = 0;
  var undoStack = [];        
  var selected = -1;
  var message = '';

  var COLORS = ['', '#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#fb8c00', '#00acc1', '#6d4c41'];
  var LETTERS = ['', 'R', 'B', 'G', 'Y', 'P', 'O', 'C', 'N'];

  function newGame(newLevel) {
    level = newLevel;
    var numColors = Math.min(2 + level, 8);
    moves = 0;
    undoStack = [];
    selected = -1;
    message = '';

    do {
      tubes = [];
      for (var t = 0; t < numColors + 2; t++) {
        tubes.push([0, 0, 0, 0]);
      }

      var pool = [];
      for (var color = 1; color <= numColors; color++) {
        for (var i = 0; i < CAPACITY; i++) {
          pool.push(color);
        }
      }

      for (var i = pool.length - 1; i > 0; i--) {      
        var j = Math.floor(Math.random() * (i + 1));
        var temp = pool[i];
        pool[i] = pool[j];
        pool[j] = temp;
      }

      var p = 0;
      for (var t = 0; t < numColors; t++) {
        for (var s = 0; s < CAPACITY; s++) {
          tubes[t][s] = pool[p];
          p++;
        }
      }
    } while (isSolved());
    draw();
  }

  function count(t) {
    var n = 0;
    for (var s = 0; s < CAPACITY; s++) {
      if (tubes[t][s] != 0) n++;
    }
    return n;
  }

  function topColor(t) {
    var n = count(t);
    if (n == 0) return 0;
    return tubes[t][n - 1];
  }

  function topRun(t) {
    var run = 0;
    for (var s = count(t) - 1; s >= 0; s--) {
      if (tubes[t][s] == topColor(t)) run++;
      else break;
    }
    return run;
  }

  function canPour(from, to) {
    if (from == to) return false;
    if (count(from) == 0) return false;
    if (count(to) == CAPACITY) return false;
    if (count(to) == 0) return true;
    return topColor(from) == topColor(to);
  }

  function pour(from, to) {
    if (!canPour(from, to)) return false;
    saveBoard();
    var color = topColor(from);
    var amount = Math.min(topRun(from), CAPACITY - count(to));
    for (var i = 0; i < amount; i++) {
      tubes[from][count(from) - 1] = 0;
      tubes[to][count(to)] = color;
    }
    moves++;
    return true;
  }

  function isSolved() {
    for (var t = 0; t < tubes.length; t++) {
      var n = count(t);
      if (n == 0) continue;
      if (n < CAPACITY) return false;
      for (var s = 1; s < CAPACITY; s++) {
        if (tubes[t][s] != tubes[t][0]) return false;
      }
    }
    return true;
  }

  function saveBoard() {
    var copy = [];
    for (var t = 0; t < tubes.length; t++) {
      copy.push(tubes[t].slice());
    }
    undoStack.push(copy);
  }

  function undo() {
    if (undoStack.length == 0) {
      message = 'Nothing to undo.';
    } else {
      tubes = undoStack.pop();
      moves--;
      message = '';
    }
    selected = -1;
    draw();
  }

  function clickTube(i) {
    if (isSolved()) return;
    if (selected == -1) {
      if (count(i) > 0) selected = i;
      message = '';
    } else if (selected == i) {
      selected = -1;
    } else {
      if (pour(selected, i)) message = '';
      else message = 'Invalid move: colors must match, or the tube must be empty.';
      selected = -1;
    }
    draw();
  }

  function draw() {
    document.getElementById('level').textContent = level;
    document.getElementById('moves').textContent = moves;
    document.getElementById('msg').textContent = message;
    document.getElementById('win').style.display = isSolved() ? 'block' : 'none';
    var board = document.getElementById('board');
    board.innerHTML = '';
    for (var t = 0; t < tubes.length; t++) {
      var tube = document.createElement('div');
      tube.className = 'tube' + (t == selected ? ' selected' : '');
      tube.onclick = (function (n) { return function () { clickTube(n); }; })(t);
      for (var k = 0; k < CAPACITY; k++) {
        var c = tubes[t][k];
        if (c == 0) continue;
        var ball = document.createElement('div');
        ball.className = 'ball';
        ball.style.background = COLORS[c];
        ball.textContent = LETTERS[c];
        tube.appendChild(ball);
      }
      board.appendChild(tube);
    }
  }

  function startGame() {
    document.getElementById('menuScreen').classList.add('hidden');
    document.getElementById('gameScreen').classList.remove('hidden');
    newGame(1);
  }

  function showMenu() {
    document.getElementById('gameScreen').classList.add('hidden');
    document.getElementById('menuScreen').classList.remove('hidden');
  }

  function setTheme(dark) {
    if (dark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
    document.getElementById('themeBtn').textContent = dark ? 'Light mode' : 'Dark mode';

    try {
      localStorage.setItem('colorsort-theme', dark ? 'dark' : 'light');
    } catch (e) { }
  }

  function toggleTheme() {
    setTheme(!document.body.classList.contains('dark'));
  }

  function loadTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem('colorsort-theme');
    } catch (e) { }

    if (saved == 'dark') {
      setTheme(true);
    } else if (saved == 'light') {
      setTheme(false);
    } else {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark);
    }
  }

  loadTheme();
