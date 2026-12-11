import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

if (!process.stdin.isTTY) {
  console.error('Запусти эту команду в интерактивном терминале VS Code.');
  process.exit(1);
}
const muted = new Writable({write(_chunk, _encoding, done) { done(); }});
const reader = createInterface({input:process.stdin, output:muted, terminal:true, historySize:0});
reader.on('SIGINT', () => process.exit(130));
process.stdout.write('Введи Gemini API key (символы скрыты): ');
const key = (await reader.question('')).trim();
reader.close();
process.stdout.write('\n');
if (!key) {
  console.error('Ключ пуст. Для запуска сайта без Gemini используй npm start.');
  process.exit(1);
}
process.env.GEMINI_API_KEY = key;
await import('../server/dev.mjs');
