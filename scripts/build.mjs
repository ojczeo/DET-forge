import { copyFile, mkdir, rename } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const source = new URL('../index.html', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const temporary = new URL(randomUUID() + '.tmp', output);

await mkdir(output, { recursive: true });
await copyFile(source, temporary);
await rename(temporary, new URL('index.html', output));
console.log('Built dist/index.html');
