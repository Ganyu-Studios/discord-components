import { consume } from '@lit/context';
import { css, html, LitElement, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { when } from 'lit/directives/when.js';
import { type OpenInFullScreenEventDetail } from '../_private/mediaGalleryFullScreenContext.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';
import { mediaItemsContext } from '../discord-media-gallery/DiscordMediaGallery.js';
import { DiscordMediaSpoileableCover } from '../discord-media-spoileable-cover/DiscordMediaSpoileableCover.js';
import MediaPlayIcon from '../svgs/MediaPlayIcon.js';

@customElement('discord-media-gallery-item')
export class DiscordMediaGalleryItem extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = [
		css`
			:host {
				display: grid;
				/* As tall as the media asks for, or as the gallery allows. */
				grid-template-rows: minmax(0, 1fr);
				grid-template-columns: minmax(0, 1fr);
				overflow: hidden;
				position: relative;

				--img-width: 100%;
				--img-height: 100%;
				--img-max-width: unset;
				--img-max-height: unset;

				img,
				video {
					position: var(--img-position, absolute);
					inset: 0;
					border-radius: 2px;
					/* Without a width from the gallery, that of the media at up to 350px high. It is known before
					   the media loads, and a container fits it. */
					width: var(
						--img-width,
						calc(min(var(--media-width), 350 * var(--media-width) / var(--media-height), var(--gallery-width, 600)) * 1px)
					);
					aspect-ratio: auto var(--media-width) / var(--media-height);
					height: var(--img-height);
					max-width: var(--img-max-width);
					max-height: var(--img-max-height);
					object-fit: cover;
					cursor: pointer;
				}

				.discord-media-gallery-open {
					display: flex;
					position: relative;
					width: 100%;
					height: 100%;
					/* The size the gallery gives to the item, or that of the media if it is smaller. */
					aspect-ratio: var(
						--item-ratio,
						min(var(--media-width, 9999), var(--item-width, 1)) / min(var(--media-height, 9999), var(--item-height, 1))
					);
					margin: 0;
					padding: 0;
					border: 0;
					border-radius: 2px;
					background: none;
					color: inherit;
					font: inherit;
					cursor: pointer;

					&:focus-visible {
						outline: 2px solid #00a8fc;
						outline-offset: -2px;
					}
				}

				.discord-media-gallery-video-container {
					max-width: 100%;
					max-height: 100%;
					cursor: pointer;

					.discord-media-attachment-control-icon {
						position: absolute;
						top: 50%;
						left: 50%;
						width: 24px;
						height: 24px;
						background-color: hsl(0 calc(1 * 0%) 0% /1);
						color: hsl(0 calc(1 * 0%) 100% /1);
						padding: 12px;
						border-radius: 50%;
						transform: translate(-50%, -50%);
						opacity: 0.6;
						transition: opacity 0.25s;
					}

					&:hover .discord-media-attachment-control-icon {
						opacity: 0.8;
					}
				}
			}

			:host([is-one-only='true']) {
				width: unset;
				height: unset;
				border-radius: 8px;
				max-width: min(100%, 600px);

				.discord-media-gallery-open {
					width: auto;
					height: auto;
				}

				img,
				video {
					width: auto;
					height: auto;
					max-width: 100%;
					max-height: 350px;
				}
			}

			.discord-media-gallery-item-gif {
				line-height: 16px;
				position: absolute;
				top: 6px;
				left: 6px;
				font-weight: bold;
				color: white;
				font-size: 13px;
				background-color: rgba(0, 0, 0, 0.65);
				padding: 4px 4px;
				border-radius: 4px;
			}
		`,
		DiscordMediaSpoileableCover.hostStyles
	];

	@property({ type: String })
	public media: string;

	@property({ type: String, attribute: 'mime-type' })
	public mimeType?: string;

	@property({ type: String })
	public description: string;

	@property({ attribute: 'real-size' })
	public realSize: string;

	@property({ type: Boolean, reflect: true })
	public spoiler = false;

	@property({ type: Number })
	public width?: number;

	@property({ type: Number })
	public height?: number;

	public static discordSupportedVideoExtensions = new Set(['mp4', 'webm', 'mov', 'avi', 'mkv', 'wmv', 'flv']);

	public static discordSupportedVideoMimeTypes = new Set([
		'video/mp4',
		'video/webm',
		'video/quicktime',
		'video/x-msvideo',
		'video/x-ms-wmv',
		'video/x-flv'
	]);

	public static isVideo(url: string, mimeType?: string | null) {
		if (mimeType && DiscordMediaGalleryItem.discordSupportedVideoMimeTypes.has(mimeType)) return true;
		const extension = url.split('.').pop() as string;
		return DiscordMediaGalleryItem.discordSupportedVideoExtensions.has(extension);
	}

	public static isGif(url: string, mimeType?: string | null) {
		if (url.endsWith('.gif')) return true;
		return mimeType === 'image/gif';
	}

	// Defaulted so SSR (where context is not resolved) reads an empty list instead of undefined;
	// the client re-resolves the context on hydration.
	@consume({ context: mediaItemsContext, subscribe: true })
	public mediaItems: DiscordMediaGalleryItem[] = [];

	public openInFullScreen() {
		const slot = this.getAttribute('slot');
		if (!slot) return;
		const position = slot.split('-')[1];
		if (!position) return;
		const numberPosition = Number(position);
		if (Number.isNaN(numberPosition)) return;

		const event = new CustomEvent<OpenInFullScreenEventDetail>('open-in-full-screen', {
			detail: {
				slot: numberPosition - 1
			},
			bubbles: true
		});

		this.dispatchEvent(event);
	}

	/**
	 * The size of the media, for the proportions of the item.
	 */
	private get mediaSize() {
		return this.width && this.height ? `--media-width: ${this.width}; --media-height: ${this.height}` : nothing;
	}

	protected override render() {
		const isVideo = DiscordMediaGalleryItem.isVideo(this.media, this.mimeType);

		const isOnlyOne = this.mediaItems.length === 1;

		// A lone video plays inline. The video attachment has no spoiler of its own, so the cover goes
		// in front of it here, as for the other items.
		if (isOnlyOne && isVideo) {
			return html`${DiscordMediaSpoileableCover.inject(this.spoiler)}<discord-video-attachment
					href=${this.media}
					spoiler=${this.spoiler}
					description=${this.description}
					class="no-top-margin"
					width=${ifDefined(this.width)}
					height=${ifDefined(this.height)}
				></discord-video-attachment>`;
		}

		return html`
			${DiscordMediaSpoileableCover.inject(this.spoiler)}
			${when(
				isVideo,
				() => html`
					<button
						type="button"
						class="discord-media-gallery-open discord-media-gallery-video-container"
						style=${this.mediaSize}
						aria-label=${this.description || 'Video'}
						@click=${this.openInFullScreen}
					>
						<video src=${this.media}></video>
						${MediaPlayIcon({ class: 'discord-media-attachment-control-icon' })}
					</button>
				`,
				() => html`
					${when(DiscordMediaGalleryItem.isGif(this.media), () => html` <div class="discord-media-gallery-item-gif">GIF</div> `)}
					<button
						type="button"
						class="discord-media-gallery-open"
						style=${this.mediaSize}
						aria-label=${ifDefined(this.description ? undefined : 'Image')}
						@click=${this.openInFullScreen}
					>
						<img src=${this.media} alt=${this.description ?? ''} />
					</button>
				`
			)}
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-media-gallery-item': DiscordMediaGalleryItem;
	}
}
