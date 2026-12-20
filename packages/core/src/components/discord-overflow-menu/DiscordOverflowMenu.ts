import { css, html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import MoreHorizontal from '../svgs/MoreHorizontal.js';

/**
 * The "⋯" button of an overflow menu, in a `discord-action-row` or as the accessory of a
 * `discord-section`. Only the button is drawn: its menu does not open.
 */
@customElement('discord-overflow-menu')
export class DiscordOverflowMenu extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			flex-shrink: 0;
		}

		button {
			display: flex;
			align-items: center;
			justify-content: center;
			box-sizing: border-box;
			width: 32px;
			height: 32px;
			margin: 0;
			padding: 0;
			color: var(--discord-secondary-button-color, #fff);
			background-color: rgb(148 148 156 / 0.122);
			border: 1px solid var(--discord-secondary-button-border, rgb(153 153 153 / 0.04));
			border-radius: 8px;
			cursor: pointer;
			transition: background-color 0.17s ease;

			&:hover {
				background-color: rgb(149 149 162 / 0.161);
			}
		}
	`;

	protected override render() {
		return html`<button type="button" aria-label="More options">${MoreHorizontal()}</button>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-overflow-menu': DiscordOverflowMenu;
	}
}
