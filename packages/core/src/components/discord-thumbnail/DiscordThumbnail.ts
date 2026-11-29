import { css, html, LitElement } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';
import { DiscordMediaSpoileableCover } from '../discord-media-spoileable-cover/DiscordMediaSpoileableCover.js';

@customElement('discord-thumbnail')
export class DiscordThumbnail extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = [
		css`
			:host {
				display: inline-block;
				width: 85px;
				height: 85px;
				border-radius: 8px;
				overflow: hidden;
			}
			button {
				display: block;
				width: 100%;
				height: 100%;
				margin: 0;
				padding: 0;
				border: 0;
				border-radius: inherit;
				background: none;
				cursor: pointer;

				&:focus-visible {
					outline: 2px solid #00a8fc;
					outline-offset: -2px;
				}
			}
			img {
				display: block;
			}
		`,
		DiscordMediaSpoileableCover.hostStyles
	];

	@property({ type: String })
	public media: string;

	@property({ type: String })
	public description: string;

	@property({ type: Boolean, reflect: true })
	public spoiler = false;

	/**
	 * Set by the spoiler cover once it is revealed.
	 *
	 * @internal
	 */
	@property({ type: Boolean, attribute: 'spoiler-revealed' })
	public spoilerRevealed = false;

	@state()
	private isOpen = false;

	protected override render() {
		return html`
			${DiscordMediaSpoileableCover.inject(this.spoiler)}
			<button
				type="button"
				aria-label=${ifDefined(this.description ? undefined : 'Thumbnail')}
				?inert=${this.spoiler && !this.spoilerRevealed}
				@click=${() => (this.isOpen = true)}
			>
				<img src=${this.media} alt=${this.description ?? ''} width="85" height="85" draggable="false" />
			</button>
			<discord-media-fullscreen-previewer
				@close-full-screen=${() => (this.isOpen = false)}
				.currentSlot=${0}
				.isOpen=${this.isOpen}
				.mediaItems=${[{ height: 85, media: this.media, mimeType: 'image', width: 85, description: this.description }]}
			></discord-media-fullscreen-previewer>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-thumbnail': DiscordThumbnail;
	}
}
