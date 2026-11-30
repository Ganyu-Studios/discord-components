import { consume } from '@lit/context';
import { css, html, isServer, LitElement, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { LightTheme } from '../../types.js';
import { messagesLightTheme } from '../discord-messages/DiscordMessages.js';

@customElement('discord-spoiler')
export class DiscordSpoiler extends LitElement implements LightTheme {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			background-color: #202225;
			border-radius: 3px;
			color: transparent;
			cursor: pointer;
		}

		:host([light-theme]) {
			background-color: #c4c9ce;
		}

		:host(:hover) {
			background-color: rgba(32, 34, 37, 0.8);
		}

		:host([light-theme]:hover) {
			background-color: #cfd3d7;
		}

		:host(:focus-visible) {
			outline: 2px solid #00a8fc;
			outline-offset: 1px;
		}

		:host([activated]) {
			color: inherit;
			background-color: hsla(0, 0%, 100%, 0.1);
		}

		:host([light-theme][activated]) {
			background-color: #e5e5e5;
		}
	`;

	@property({ type: Boolean, reflect: true })
	public activated = false;

	/**
	 * Whether to use light theme or not.
	 */
	@consume({ context: messagesLightTheme })
	@property({ type: Boolean, reflect: true, attribute: 'light-theme' })
	public lightTheme = false;

	/**
	 * Until it is revealed, the spoiler is a button named "Spoiler": a button's children are
	 * presentational, so screen readers announce the name instead of reading the hidden text.
	 */
	private readonly internals = isServer ? undefined : this.attachInternals();

	public constructor() {
		super();
		if (isServer) return;
		this.addEventListener('click', () => this.reveal());
		this.addEventListener('keydown', (event) => {
			if (this.activated) return;
			if (event.key === 'Enter') this.reveal();
			// A native button activates on Space when it is released, and Space must not scroll the page.
			else if (event.key === ' ') event.preventDefault();
		});
		this.addEventListener('keyup', (event) => {
			if (!this.activated && event.key === ' ') this.reveal();
		});
	}

	public override connectedCallback() {
		super.connectedCallback();
		// Set on connect: setting tabIndex in the constructor throws in document.createElement.
		if (!this.activated && !this.hasAttribute('tabindex')) this.tabIndex = 0;
	}

	private reveal() {
		this.activated = true;
	}

	protected override willUpdate(changed: PropertyValues<this>) {
		if (!changed.has('activated') || !this.internals) return;
		this.internals.role = this.activated ? null : 'button';
		this.internals.ariaLabel = this.activated ? null : 'Spoiler';
		if (this.activated) this.removeAttribute('tabindex');
	}

	protected override render() {
		return html`<slot></slot>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-spoiler': DiscordSpoiler;
	}
}
