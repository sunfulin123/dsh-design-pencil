/** Write an offline editable Workspace OP using the same template as canvas begin. */
import { writeFile } from 'node:fs/promises';
import { defaultWorkspaceDocument } from './workspace-template.mjs';

const [output, ...extra] = process.argv.slice(2);
if (!output || extra.length || !output.endsWith('.op')) throw new Error('Usage: node workspace-board-cli.mjs <new-file.op>');
await writeFile(output, JSON.stringify(defaultWorkspaceDocument()), { flag: 'wx' });
