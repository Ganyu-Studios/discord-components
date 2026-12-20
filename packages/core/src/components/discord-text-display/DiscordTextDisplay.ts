import { css, html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';

@customElement('discord-text-display')
export class DiscordTextDisplay extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			/* Blocks in a section whose text wraps around its accessory (see DiscordSection). */
			display: var(--discord-section-text-display, flex);
			flex: 1;
			flex-direction: column;
			row-gap: 4px;
			/* Smaller in a container (see DiscordContainer). */
			font-size: var(--discord-text-display-font-size, 16px);
			line-height: 1.375em;
			font-family: 'gg sans', 'Noto Sans', Whitney, 'Helvetica Neue', Helvetica, Roboto, Arial, sans-serif;
			justify-content: var(--justify-content, flex-start);
		}

		/* One block for all the slotted content, so text, formatting and emojis flow inline as they
		   do in a message instead of each becoming its own flex row. */
		.discord-text-display-content {
			display: block;
			min-width: 0;
			overflow-wrap: anywhere;
		}

		/* No margin above a header that opens the text, nor under one that closes it. */
		::slotted(discord-header:is([position='first'], [position='only'])) {
			--margin-top: 0px;
		}

		::slotted(discord-header:is([position='last'], [position='only'])) {
			--margin-bottom: 0px;
		}
	`;

	private setHeaderPositions() {
		const nodes = [...this.childNodes].filter((node) => node instanceof Element || (node instanceof Text && node.data.trim() !== ''));

		for (const [index, node] of nodes.entries()) {
			if (!(node instanceof Element) || node.localName !== 'discord-header') continue;
			const first = index === 0;
			const last = index === nodes.length - 1;
			node.setAttribute('position', first && last ? 'only' : first ? 'first' : last ? 'last' : 'middle');
		}
	}

	/* The slot of server-rendered markup is already filled, so it may not fire slotchange. */
	protected override firstUpdated() {
		this.setHeaderPositions();
	}

	protected override render() {
		return html`<div class="discord-text-display-content"><slot @slotchange=${this.setHeaderPositions}></slot></div>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-text-display': DiscordTextDisplay;
	}
}
