'use strict';
// Hyder AI OS demo: fixed local replies only. No AI, no network, no secrets.
// All user text is added with textContent, so typed HTML can never run.

var logEl = document.getElementById('log');
var tasksEl = document.getElementById('tasks');
var inputEl = document.getElementById('cmd');

function addLine(text) {
  var li = document.createElement('li');
  li.textContent = text;
  logEl.prepend(li);
}

function run(raw) {
  var cmd = String(raw || '').trim();
  if (!cmd) return;
  var lower = cmd.toLowerCase();
  addLine('> ' + cmd);

  if (lower === 'help') {
    addLine('Commands: help, status, time, about, task <text>, clear');
  } else if (lower === 'status') {
    addLine('Demo status: running locally in your browser. The full app is experimental and was not verified end-to-end in the Dec 2026 cleanup.');
  } else if (lower === 'time') {
    addLine('Your device time: ' + new Date().toLocaleString());
  } else if (lower === 'about') {
    addLine('Hyder AI OS is an experimental React + Vite assistant UI by CodeWithSyed786. AI features need your own Gemini API key.');
  } else if (lower.indexOf('task ') === 0) {
    var text = cmd.slice(5).trim();
    if (text) {
      var li = document.createElement('li');
      li.textContent = text;
      tasksEl.appendChild(li);
      addLine('Task added (demo list only).');
    }
  } else if (lower === 'clear') {
    tasksEl.replaceChildren();
    addLine('Demo tasks cleared.');
  } else {
    addLine('Unknown demo command. Type "help". (A real AI reply would need the full app + your API key.)');
  }
}

document.getElementById('cmd-form').addEventListener('submit', function (e) {
  e.preventDefault();
  run(inputEl.value);
  inputEl.value = '';
  inputEl.focus();
});

document.querySelectorAll('[data-cmd]').forEach(function (btn) {
  btn.addEventListener('click', function () { run(btn.getAttribute('data-cmd')); });
});

addLine('Demo ready. Type "help" to start.');
