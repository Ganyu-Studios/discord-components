import type { HLJSApi } from 'highlight.js';
import { isServer } from 'lit';

/**
 * highlight.js with every language is most of the browser bundle, while most transcripts have no
 * code at all. The browser loads it on demand, from its own chunk, the first time a code block or a
 * text file preview needs it. Server rendering has no first paint to protect, so it loads it up
 * front and highlights synchronously as before.
 */
let instance: HLJSApi | undefined = isServer ? (await import('highlight.js')).default : undefined;
let loading: Promise<HLJSApi> | undefined;

async function importHighlighter(): Promise<HLJSApi> {
	const module = await import('highlight.js');
	return module.default;
}

/**
 * highlight.js, when it is loaded.
 */
export function highlighter(): HLJSApi | undefined {
	return instance;
}

/**
 * Load highlight.js once, however many components ask for it.
 */
export async function loadHighlighter(): Promise<HLJSApi> {
	loading ??= importHighlighter();
	const hljs = await loading;
	instance = hljs;
	return hljs;
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Escape text for HTML, as highlight.js does with what it does not color: the plain stand-in shown
 * until it loads goes through the same `unsafeHTML` as its output.
 *
 * @param text - The text
 */
export function escapeCode(text: string): string {
	return text.replaceAll(/["&'<>]/g, (character) => ESCAPES[character]!);
}
