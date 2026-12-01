/**
 * this file is based on
 * https://github.com/ItzDerock/discord-components/tree/main/packages/core/src/components/discord-code-block
 */

import { consume } from '@lit/context';
import { html, isServer, LitElement, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { keyed } from 'lit/directives/keyed.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { LightTheme } from '../../types.js';
import { escapeCode, highlighter, loadHighlighter } from '../_private/highlight.js';
import { clearServerRender, hasServerRender } from '../_private/serverRenderedRoot.js';
import { messagesLightTheme } from '../discord-messages/DiscordMessages.js';

@customElement('discord-code-block')
export class DiscordCodeBlock extends LitElement implements LightTheme {
	/**
	 * Whether the highlighted code the server rendered is still shown, until highlight.js loads.
	 */
	private keepsServerRender = false;

	protected override createRenderRoot() {
		// The server's output is already highlighted: keep it until the client can highlight too,
		// instead of swapping it for uncolored code in between.
		this.keepsServerRender = hasServerRender(this) && !highlighter();
		if (!this.keepsServerRender) clearServerRender(this);
		return this;
	}

	protected override shouldUpdate(changed: PropertyValues): boolean {
		// Rendering into the light DOM would add a second copy next to the server's.
		return !this.keepsServerRender && super.shouldUpdate(changed);
	}

	public override connectedCallback() {
		super.connectedCallback();
		if (!isServer && !highlighter()) void this.highlightOnceLoaded();
	}

	/**
	 * Load highlight.js, then render the highlighted version in place of the server's or the plain one.
	 */
	private async highlightOnceLoaded() {
		await loadHighlighter();
		if (this.keepsServerRender) {
			this.keepsServerRender = false;
			clearServerRender(this);
		}

		this.requestUpdate();
	}

	@property()
	public language: string | undefined;

	/**
	 * The code to display.
	 */
	@property()
	public code: string;

	@consume({ context: messagesLightTheme, subscribe: true })
	@property({ type: Boolean, reflect: true, attribute: 'light-theme' })
	public lightTheme = false;

	public override render() {
		// Until highlight.js loads, the code shows uncolored in the same box.
		const hljs = highlighter();
		const language = this.language && hljs?.getLanguage(this.language) ? this.language : 'plaintext';

		const parsed = unsafeHTML(hljs ? hljs.highlight(this.code ?? '', { language }).value : escapeCode(this.code ?? ''));

		// Keyed on whether it is highlighted, so the highlighted code gets a new box instead of being
		// written into the plain one. WebKit lays out the message 3.5px taller when the code changes
		// in place, and a fresh layout puts it back.
		return keyed(
			Boolean(hljs),
			html`<div class="discord-code-block-pre discord-code-block-pre--multiline language">
				<code class=${`hljs language-${language}`}>${parsed}</code>
			</div>`
		);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-code-block': DiscordCodeBlock;
	}
}
