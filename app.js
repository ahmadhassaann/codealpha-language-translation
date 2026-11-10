const languages = [
  ['en', 'English'], ['ur', 'Urdu'], ['hi', 'Hindi'], ['ar', 'Arabic'], ['bn', 'Bengali'],
  ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['it', 'Italian'], ['pt', 'Portuguese'],
  ['zh-CN', 'Chinese (Simplified)'], ['ja', 'Japanese'], ['ko', 'Korean'],
  ['tr', 'Turkish'], ['ru', 'Russian'],
];

const source = document.querySelector('#source');
const target = document.querySelector('#target');
const input = document.querySelector('#input');
const output = document.querySelector('#output');
const translate = document.querySelector('#translate');
const copy = document.querySelector('#copy');
const status = document.querySelector('#status');

source.add(new Option('Detect automatically', 'auto'));
for (const [code, name] of languages) {
  source.add(new Option(name, code));
  target.add(new Option(name, code));
}
target.value = 'ur';

input.addEventListener('input', () => {
  document.querySelector('#count').textContent = input.value.length.toLocaleString('en') + ' / 5,000';
});

document.querySelector('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  output.value = '';
  copy.disabled = true;
  translate.disabled = true;
  source.disabled = target.disabled = input.readOnly = true;
  status.textContent = 'Translating…';
  try {
    const response = await fetch('/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input.value, source: source.value, target: target.value }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    output.value = result.translation;
    copy.disabled = !output.value;
    const language = languages.find(([code]) => code === result.detected)?.[1] ?? result.detected;
    status.textContent = language ? 'Detected language: ' + language : 'Translation ready.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    source.disabled = target.disabled = input.readOnly = false;
    translate.disabled = false;
  }
});

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = 'Copied.';
  } catch {
    output.focus();
    output.select();
    status.textContent = 'Translation selected. Press Ctrl+C or Command+C to copy.';
  }
});
