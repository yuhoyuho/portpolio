import { content } from '../src/content/index.ts';
import { validateContent } from '../src/lib/content/validate.ts';
const errors = validateContent(content);
if (errors.length) {
    console.error('CONTENT_GATE_BLOCKED\n' + errors.join('\n'));
    process.exitCode = 1;
}
else
    console.log('Content release gate passed');
