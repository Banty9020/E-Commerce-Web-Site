const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');

userInput.addEventListener("input", () => {
  userInput.style.height = "auto";
  userInput.style.height = userInput.scrollHeight + "px";
});


let history = [];

function appendMessage(content, sender) {
  const div = document.createElement('div');
  div.className = `message ${sender}`;
  div.innerHTML = content
  .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>')
  .replace(/\\n/g, '<br>')
  .replace(/\n/g, '<br>');
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;

  appendMessage(message, 'user');
  userInput.value = '';

  history.push({ role: 'user', content: message });

  const res = await fetch('/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history })
  });

  const data = await res.json();
  appendMessage(data.reply, 'bot');

  history.push({ role: 'assistant', content: data.reply });
}

// Voice input
const micBtn = document.createElement("button");
micBtn.textContent = "🎤";
document.querySelector(".input-container").appendChild(micBtn);

const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = 'en-IN';
recognition.interimResults = false;

micBtn.onclick = () => {
  recognition.start();
};

recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript;
  document.getElementById('user-input').value = transcript;
  sendMessage();
};
