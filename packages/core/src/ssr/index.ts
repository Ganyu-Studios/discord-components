/**
 * Server-side rendering entry point (`@penwin/discord-components-core/ssr`).
 *
 * Registers every component and renders them through Lit SSR to HTML with declarative shadow DOM,
 * so a page displays its messages before (or without) the client bundle.
 *
 * Load the client bundle on the page as well: it re-renders each server-rendered component in
 * place (see `_private/serverRenderedRoot.ts`), which brings back interactivity and anything that
 * is only known from live children.
 *
 * Profiles, avatars and the other options are read from the global config. Either set
 * `globalThis.$discordMessage` before importing this module, or call {@link setConfig} afterwards
 * (it keeps the live `profiles`/`avatars` collections in sync), then render:
 *
 * ```ts
 * import { renderMarkup, setConfig } from '@penwin/discord-components-core/ssr';
 *
 * setConfig({ profiles: { '1': { author: 'User' } } });
 * const out = await renderMarkup('<discord-messages>…</discord-messages>');
 * ```
 */
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { SERVER_LIGHT_DOM_ATTRIBUTE } from '../components/_private/serverRenderedRoot.js';
// Side-effect import: registers every custom element so Lit SSR can render them.
import '../index.js';

export { render } from '@lit-labs/ssr';
export { collectResult } from '@lit-labs/ssr/lib/render-result.js';
export { html } from 'lit';
export { setConfig } from '../config.js';

/**
 * Render a Lit template to an HTML string with declarative shadow DOM.
 *
 * @param value - The Lit `TemplateResult` (or renderable) to render.
 * @returns The rendered HTML.
 */
export async function renderToString(value: Parameters<typeof render>[0]): Promise<string> {
	return moveToLightDom(await collectResult(render(value)));
}

/**
 * Render an HTML string of custom-element markup (e.g. built by a server-side template) to HTML
 * with declarative shadow DOM. Lit SSR expands every registered custom element found in it.
 *
 * @param markup - The HTML string to expand.
 * @returns The rendered HTML.
 */
export async function renderMarkup(markup: string): Promise<string> {
	return moveToLightDom(await collectResult(render(html`${unsafeHTML(markup)}`)));
}

/**
 * Components that render into their light DOM in the browser, where the page's stylesheet
 * (`base.css`) styles them. Lit SSR still renders them into a declarative shadow root, which the
 * page's styles do not reach, so until the client bundle replaced it their output showed unstyled.
 */
const LIGHT_DOM_HOST = /<(?:discord-code-block|discord-text-file-attachment-previewer)(?:\s+[^\s"'=>]+(?:=(?:"[^"]*"|'[^']*'|[^\s>]*))?)*\s*>/g;
const SHADOW_TEMPLATE = /<template\b[^>]*\bshadowroot(?:mode)?=[^>]*>/y;
const TEMPLATE_TAG = /<template\b[^>]*>|<\/template>/g;

/**
 * Move the server output of the light DOM components out of their declarative shadow root and into
 * their light DOM, where the browser renders them too, and mark them so the client takes it over.
 *
 * @param markup - Rendered HTML.
 */
function moveToLightDom(markup: string): string {
	const hosts = new RegExp(LIGHT_DOM_HOST);
	let out = '';
	let from = 0;

	for (let host = hosts.exec(markup); host; host = hosts.exec(markup)) {
		const afterHost = host.index + host[0].length;
		SHADOW_TEMPLATE.lastIndex = afterHost;
		const template = SHADOW_TEMPLATE.exec(markup);
		if (!template) continue;

		// The matching close tag: the content can hold other components' shadow root templates.
		const contentStart = afterHost + template[0].length;
		const tags = new RegExp(TEMPLATE_TAG);
		tags.lastIndex = contentStart;
		let depth = 1;
		let close: RegExpExecArray | null = null;
		while (depth > 0) {
			close = tags.exec(markup);
			if (!close) return out + markup.slice(from);
			depth += close[0] === '</template>' ? -1 : 1;
		}

		out += `${markup.slice(from, host.index)}${host[0].slice(0, -1)} ${SERVER_LIGHT_DOM_ATTRIBUTE}>`;
		out += moveToLightDom(markup.slice(contentStart, close!.index));
		from = close!.index + close![0].length;
		hosts.lastIndex = from;
	}

	return out + markup.slice(from);
}
