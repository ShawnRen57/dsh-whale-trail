// A local companion build can contain a machine-specific desktop manifest.
import {existsSync} from 'node:fs';
if (existsSync('lib/desktop-manifest.json')) {
  throw new Error('Use a clean checkout without the local desktop manifest for npm releases.');
}
