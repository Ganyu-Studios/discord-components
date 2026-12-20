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
				--discord-thumbnail-size: 85px;
				display: inline-block;
				flex-shrink: 0;
				width: var(--discord-thumbnail-size);
				height: var(--discord-thumbnail-size);
				border-radius: 8px;
				overflow: hidden;
			}
			:host([size='2']),
			:host([size='3']) {
				--discord-thumbnail-size: 60px;
			}
			:host([size='4']) {
				--discord-thumbnail-size: 40px;
			}
			/* The responsive sizes drop one step in Discord when the message is under 430px wide, which is
			   this viewport with the avatar next to it. */
			@media (max-width: 549.98px) {
				:host {
					--discord-thumbnail-size: 60px;
				}
				:host([size='1']) {
					--discord-thumbnail-size: 85px;
				}
				:host([size='2']) {
					--discord-thumbnail-size: 40px;
				}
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
				width: 100%;
				height: 100%;
				object-fit: cover;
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
	 * How large it is, as in Discord's `size` field:
	 * - `0`: large (85px), or medium on narrow screens. The default.
	 * - `1`: large.
	 * - `2`: medium (60px), or small on narrow screens.
	 * - `3`: medium.
	 * - `4`: small (40px).
	 */
	@property({ type: Number, reflect: true })
	public size: 0 | 1 | 2 | 3 | 4 = 0;

	@state()
	private isOpen = false;

	protected override render() {
		return html`
			${DiscordMediaSpoileableCover.inject(this.spoiler)}
			<button type="button" aria-label=${ifDefined(this.description ? undefined : 'Thumbnail')} @click=${() => (this.isOpen = true)}>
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
