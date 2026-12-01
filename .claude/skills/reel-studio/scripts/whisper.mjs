// Word-level transcription with whisper.cpp (via @remotion/install-whisper-cpp).
//   node whisper.mjs install <cacheDir> <model>
//   node whisper.mjs transcribe <cacheDir> <model> <audio16k.wav> <out-words.json> [language|auto]
// Run from the engine folder so the package resolves.
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const {installWhisperCpp, downloadWhisperModel, transcribe, toCaptions} = require('@remotion/install-whisper-cpp');

const VERSION = '1.7.5';
const [cmd, cache, model, input, out, language = 'auto'] = process.argv.slice(2);
const whisperPath = path.join(cache, 'whisper.cpp');

if (cmd === 'install') {
  await installWhisperCpp({to: whisperPath, version: VERSION, printOutput: false});
  await downloadWhisperModel({model, folder: whisperPath, printOutput: false});
  console.log('whisper.cpp ready');
} else if (cmd === 'transcribe') {
  const res = await transcribe({
    inputPath: input,
    whisperPath,
    whisperCppVersion: VERSION,
    model,
    tokenLevelTimestamps: true,
    language: language === 'auto' ? null : language,
    splitOnWord: true,
    printOutput: false,
  });
  const {captions} = toCaptions({whisperCppOutput: res});
  // Merge tokens into words: a token that starts with a space begins a new word.
  const words = [];
  for (const c of captions) {
    const t = c.text;
    if (!t.trim() || /^\[.*\]$/.test(t.trim())) continue;
    if (words.length === 0 || /^\s/.test(t)) {
      words.push({text: t.trim(), startMs: Math.round(c.startMs), endMs: Math.round(c.endMs)});
    } else {
      const w = words[words.length - 1];
      w.text += t;
      w.endMs = Math.round(c.endMs);
    }
  }
  // Keep timings monotonic and give every word at least 80 ms.
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (i > 0 && w.startMs < words[i - 1].startMs) w.startMs = words[i - 1].startMs;
    if (w.endMs < w.startMs + 80) w.endMs = w.startMs + 80;
  }
  fs.writeFileSync(out, JSON.stringify({language: res.result?.language ?? language, words}, null, 1));
  console.log(`${words.length} words -> ${out}`);
} else {
  console.error('usage: whisper.mjs install|transcribe ...');
  process.exit(1);
}
