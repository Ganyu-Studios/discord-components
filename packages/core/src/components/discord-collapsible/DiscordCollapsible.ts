import { consume } from '@lit/context';
import { css, html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { LightTheme } from '../../types.js';
import { messagesLightTheme } from '../discord-messages/DiscordMessages.js';

/**
 * A group of `discord-collapsible-item`s that open and close on their own.
 *
 * On its own it is a card. In a `discord-container`, which is already one, it drops its card and
 * draws a line under itself instead when something follows it. The container asks for that with
 * inherited custom properties, so it also holds without JavaScript.
 */
@customElement('discord-collapsible')
export class DiscordCollapsible extends LitElement implements LightTheme {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			--discord-collapsible-border-color: var(--border, #44454c);
			display: flex;
			flex-direction: column;
			box-sizing: border-box;
			width: 100%;
			max-width: 600px;
			padding: var(--discord-collapsible-padding, 16px);
			color: #f3f3f4;
			background-color: var(--discord-collapsible-background, #393a41);
			border: var(--discord-collapsible-border-width, 1px) solid var(--discord-collapsible-border-color);
			border-radius: var(--discord-collapsible-border-radius, 8px);
			font-family: 'gg sans', 'Noto Sans', Whitney, 'Helvetica Neue', Helvetica, Roboto, Arial, sans-serif;
		}

		/* A container fits its content, so it would resize when an item opens or closes. This empty line
		   asks for 600px, and can still break, so it does not stop the container from shrinking. */
		:host::before {
			content: '. .';
			height: 0;
			overflow: hidden;
			visibility: hidden;
			font-size: 0;
			word-spacing: 600px;
		}

		:host(:not(:last-child)) {
			padding-bottom: var(--discord-collapsible-divider-padding, 16px);
			border-bottom-width: 1px;
		}

		:host([light-theme]) {
			--discord-collapsible-border-color: hsl(240 4% 60.784% / 0.2784313725490196);
			--discord-collapsible-description-color: #6c6d76;
			--discord-collapsible-chevron-color: #28282d;
			color: #2e3338;
			background-color: var(--discord-collapsible-background, #fff);
		}

		::slotted(discord-collapsible-item) {
			border-bottom: 1px solid var(--discord-collapsible-border-color);
			padding: 8px 0;
		}

		::slotted(discord-collapsible-item:first-child) {
			padding-top: 0;
		}

		::slotted(discord-collapsible-item:last-child) {
			border-bottom: 0;
			padding-bottom: 0;
		}
	`;

	@consume({ context: messagesLightTheme, subscribe: true })
	@property({ type: Boolean, reflect: true, attribute: 'light-theme' })
	public lightTheme = false;

	protected override render() {
		return html`<slot></slot>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-collapsible': DiscordCollapsible;
	}
}
