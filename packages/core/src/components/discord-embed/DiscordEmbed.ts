import { consume } from '@lit/context';
import { css, html, LitElement, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { when } from 'lit/directives/when.js';
import type { Emoji, LightTheme } from '../../types.js';
import { getGlobalEmojiUrl } from '../../util.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';
import { DiscordMediaGalleryItem } from '../discord-media-gallery-item/DiscordMediaGalleryItem.js';
import { messagesLightTheme } from '../discord-messages/DiscordMessages.js';

@customElement('discord-embed')
export class DiscordEmbed extends LitElement implements LightTheme {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			color: #f3f3f4;
			display: flex;
			font-size: 13px;
			line-height: 1.375rem;
			/* Half of the 4px between the parts of a message, like the padding of discord-attachments. */
			margin-bottom: 0.125rem;
			margin-top: 0.125rem;
		}

		:host .discord-left-border {
			background-color: #4c4d54;
			border-radius: 4px 0 0 4px;
			flex-shrink: 0;
			width: 4px;
		}

		:host([light-theme]) {
			color: #2e3338;

			.discord-left-border {
				background-color: #e2e2e4;
			}
		}

		:host .discord-embed-root {
			display: grid;
			/* minmax(0, …) so the column can be narrower than the embed's widest child on small screens. */
			grid-template-columns: minmax(0, 1fr);
			grid-auto-flow: row;
			grid-row-gap: 0.25rem;
			min-height: 0;
			min-width: 0;
			text-indent: 0;
		}

		:host .discord-embed-wrapper {
			border-radius: 0 4px 4px 0;
			justify-self: start;
			align-self: start;
			display: grid;
			box-sizing: border-box;
			max-width: min(520px, 100%);
			background-color: var(--background, #393a41);
			border: 1px solid var(--border, #44454c);
		}

		:host([light-theme]) .discord-embed-wrapper {
			--background: color-mix(in oklab, hsl(0 calc(1 * 0%) 100% /1) 100%, #000 0%);
			--border: color-mix(in oklab, hsl(240 calc(1 * 4%) 60.784% /0.2784313725490196) 100%, hsl(0 0% 0% /0.2784313725490196) 0%);
		}

		:host .discord-embed-wrapper .discord-embed-grid {
			display: inline-grid;
			/* Content, then the thumbnail. Both explicit so media can span them with 1 / -1. */
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-rows: auto;
			box-sizing: border-box;
			max-width: 100%;
			padding: 0.125rem 1rem 1rem 0.75rem;
		}

		:host .discord-embed-thumbnail {
			border-radius: 4px;
			flex-shrink: 0;
			grid-column: 2/2;
			grid-row: 1/8;
			align-self: start;
			justify-self: end;
			margin: 8px 0 0 16px;
			padding: 0;
			border: 0;
			background: none;
			cursor: pointer;

			img {
				display: block;
				border-radius: inherit;
				max-height: 80px;
				max-width: 80px;
				object-fit: contain;
				object-position: top center;
			}
		}

		/* The thumbnail and the image open the media viewer. */
		.discord-embed-open {
			color: inherit;
			font: inherit;

			&:focus-visible {
				outline: 2px solid #00a8fc;
				outline-offset: 2px;
			}
		}

		:host .discord-embed-image-button {
			display: block;
			/* The image keeps its size, up to 400 by 300. */
			width: fit-content;
			max-width: 400px;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: 4px;
			background: none;
			cursor: pointer;
			text-align: start;
		}

		:host .discord-embed-author {
			-webkit-box-align: center;
			align-items: center;
			color: #fff;
			font-size: 14px;
			display: flex;
			font-weight: 600;
			grid-column: 1 / 1;
			margin-top: 8px;
			min-width: 0;
		}

		:host([light-theme]) .discord-embed-author {
			color: #060607;
		}

		:host .discord-embed-author a {
			color: #fff;
			font-weight: 600;
			text-decoration: none;
		}

		:host .discord-embed-author a:hover {
			text-decoration: underline;
		}

		:host([light-theme]) .discord-embed-author a {
			color: #060607;
		}

		:host .discord-embed-author .discord-author-image {
			border-radius: 50%;
			height: 24px;
			margin-right: 8px;
			width: 24px;
		}

		:host .discord-embed-author-block,
		:host .discord-embed-author-block > span {
			max-width: 95%;
		}

		:host .discord-embed-provider {
			font-size: 0.75rem;
			line-height: 1rem;
			font-weight: 400;
			grid-column: 1/1;
			margin-top: 8px;
			unicode-bidi: plaintext;
			text-align: left;
		}

		:host([light-theme]) .discord-embed-provider {
			color: #4f545c;
		}

		:host .discord-embed-title {
			-webkit-box-align: center;
			align-items: center;
			color: #fff;
			display: inline-block;
			font-size: 1rem;
			font-weight: 600;
			grid-column: 1 / 1;
			margin-top: 8px;
			min-width: 0;
			max-width: 400px;
		}

		:host .discord-embed-title a {
			color: var(--color, color-mix(in oklab, hsl(213.934 calc(1 * 85.915%) 72.157% /1) 100%, #000 0%));
			font-weight: 600;
			text-decoration: none;
		}

		:host([light-theme]) .discord-embed-title {
			color: #060607;
			a {
				--color: #0074e3;
			}
		}

		:host .discord-embed-title a:hover {
			text-decoration: underline;
		}

		:host .discord-embed-image {
			border-radius: 4px;
			display: block;
			max-width: 100%;
			max-height: 300px;
		}

		:host .discord-embed-media {
			border-radius: 4px;
			contain: paint;
			display: block;
			/* Under the thumbnail too. */
			grid-column: 1 / -1;
			margin-top: 16px;
		}

		:host .discord-embed-media.discord-embed-media-video {
			height: 225px;
		}

		:host .discord-embed.media .discord-embed-image {
			overflow: hidden;
			position: relative;
			user-select: text;
		}

		.discord-embed-image {
			cursor: pointer;
		}

		:host .discord-embed-media .discord-embed-video {
			-webkit-box-align: center;
			-webkit-box-pack: center;
			align-items: center;
			border-radius: 0;
			cursor: pointer;
			display: flex;
			height: 100%;
			justify-content: center;
			max-height: 100%;
			width: 100%;

			width: 400px;
			height: 225px;
			left: 0px;
			top: 0px;
		}

		.discord-embed-custom-emoji {
			display: inline-block;
		}

		.discord-embed-custom-emoji .discord-embed-custom-emoji-image {
			width: 18px;
			height: 18px;
			vertical-align: bottom;
		}

		slot[name='footer']::slotted(*) {
			grid-column: 1/3;
			grid-row: auto/auto;
		}
	`;

	/**
	 * The color to use for the embed's left border.
	 * Can be any [CSS color value](https://www.w3schools.com/cssref/css_colors_legal.asp).
	 */
	@property()
	public color: string;

	/**
	 * The author's name.
	 */
	@property({ attribute: 'author-name' })
	public authorName: string;

	/**
	 * The author's avatar URL.
	 */
	@property({ attribute: 'author-image' })
	public authorImage: string;

	/**
	 * The URL to open when you click on the author's name.
	 */
	@property({ attribute: 'author-url' })
	public authorUrl: string;

	/**
	 * The embed title.
	 */
	@property({ attribute: 'embed-title' })
	public embedTitle: string;

	/**
	 * An emoji that is prefixed to {@link DiscordEmbed.embedTitle | embedTitle}.
	 *
	 * This should be keyed as `{ key: { emojiData } }` wherein `key`
	 * should occur in the {@link DiscordEmbed.embedTitle | embedTitle}.
	 *
	 * By default this component will use the global emojis from
	 * {@link getGlobalEmojiUrl}, however on SSR frameworks like Nuxt 3 global config doesn't
	 * work so we provide this as an alternative method.
	 */
	@property({ attribute: false })
	public embedEmojisMap: { [key: string]: Emoji } = {};

	/**
	 * The URL to open when you click on the embed title.
	 */
	@property()
	public url: string;

	/**
	 * The thumbnail image to use.
	 */
	@property()
	public thumbnail: string;

	/**
	 * The embed image to use (displayed at the bottom).
	 */
	@property()
	public image: string;

	/**
	 * The embed video to use (displayed at the bottom, same slot as the image).
	 *
	 * @remarks
	 * - YouTube videos will not be playable on your projects, this is due to YouTube using DASH to play their videos rather
	 * than providing the raw media stream (in a container such as mp4 or ogg). Links to regular MP4 files (such as on a CDN) however
	 * will autoplay!
	 * - Video takes priority over image.
	 * - Providing both a video and an image will ensure the image is shown to users with browsers
	 * that do not support HTML5 video playback.
	 * @example https://download.blender.org/peach/bigbuckbunny_movies/big_buck_bunny_1080p_stereo.ogg
	 */
	@property()
	public video: string;

	/**
	 * The provider to show above the embed, for example for YouTube videos it will show "YouTube" at the top of the embed (above the author)
	 *
	 * @example YouTube
	 */
	@property()
	public provider: string;

	@consume({ context: messagesLightTheme, subscribe: true })
	@property({ type: Boolean, reflect: true, attribute: 'light-theme' })
	public lightTheme = false;

	@state()
	private isThumbnailOpen = false;

	@state()
	private isImageOpen = false;

	protected override render() {
		const emojiParsedAuthorName = this.parseTitle(this.authorName);
		const emojiParsedEmbedTitle = this.parseTitle(this.embedTitle);

		return html`<div style=${styleMap({ 'background-color': this.color })} class="discord-left-border"></div>
			<div class="discord-embed-root">
				<div class="discord-embed-wrapper">
					<div class="discord-embed-grid">
						${when(this.provider, () => html`<div class="discord-embed-provider">${this.provider}</div>`)}
						${when(
							emojiParsedAuthorName,
							() =>
								html`<div class="discord-embed-author">
									${when(
										this.authorImage,
										() => html`<img src=${ifDefined(this.authorImage)} alt="" class="discord-author-image" />`
									)}
									${when(
										this.authorUrl,
										() =>
											html`<a
												href=${ifDefined(this.authorUrl)}
												target="_blank"
												rel="noopener noreferrer"
												class="discord-embed-author-block"
											>
												<span class="discord-embed-author-block">${emojiParsedAuthorName}</span>
											</a>`,
										() => html`<span class="discord-embed-author-block">${emojiParsedAuthorName}</span>`
									)}
								</div>`
						)}
						${when(
							emojiParsedEmbedTitle,
							() =>
								html`<div class="discord-embed-title">
									${
										this.url
											? html`<a href="${this.url}" target="_blank" rel="noopener noreferrer"> ${emojiParsedEmbedTitle} </a>`
											: html`${emojiParsedEmbedTitle}`
									}
								</div>`
						)}
						<slot name="description"></slot>
						<slot name="fields"></slot>
						${when(
							this.image || this.video,
							() =>
								html`<div class=${classMap({ 'discord-embed-media': true, 'discord-embed-media-video': Boolean(this.video) })}>
									${this.renderMedia()}
								</div>`
						)}
						${when(
							this.thumbnail,
							() => html`
								<button
									type="button"
									class="discord-embed-thumbnail discord-embed-open"
									aria-label="Thumbnail"
									@click=${() => (this.isThumbnailOpen = true)}
								>
									<img src=${ifDefined(this.thumbnail)} alt="" />
								</button>
								<discord-media-fullscreen-previewer
									.isOpen=${this.isThumbnailOpen}
									@close-full-screen=${() => (this.isThumbnailOpen = false)}
									.mediaItems=${[
										{ media: this.thumbnail, type: DiscordMediaGalleryItem.isGif(this.thumbnail) ? 'image/gif' : 'image/webp' }
									]}
								></discord-media-fullscreen-previewer>
							`
						)}
						<slot name="footer"></slot>
					</div>
				</div>
				${when(
					this.image,
					() =>
						html`<discord-media-fullscreen-previewer
							@close-full-screen=${() => (this.isImageOpen = false)}
							.currentSlot=${0}
							.isOpen=${this.isImageOpen}
							.mediaItems=${[{ media: this.image, mimeType: 'image/webp' }]}
						></discord-media-fullscreen-previewer>`
				)}
			</div> `;
	}

	private renderMedia() {
		if (this.video) {
			return html`
				<video
					controls
					muted
					preload="none"
					poster=${ifDefined(this.image)}
					src=${ifDefined(this.video)}
					height="225"
					width="400"
					class="discord-embed-video"
				>
					<img src=${ifDefined(this.image)} alt="Discord embed media" class="discord-embed-image" />
				</video>
			`;
		}

		if (this.image) {
			return html`<button
				type="button"
				class="discord-embed-image-button discord-embed-open"
				aria-label="Image"
				@click=${() => (this.isImageOpen = true)}
			>
				<img src=${ifDefined(this.image)} alt="" class="discord-embed-image" />
			</button>`;
		}

		return null;
	}

	private parseTitle(title?: string) {
		if (!title) return null;

		const el: (TemplateResult<1> | string)[] = [];
		let complete = '';

		for (const words of title.split('\n')) {
			for (const word of words.split(' ')) {
				const emoji = getGlobalEmojiUrl(word) ?? this.embedEmojisMap[word] ?? ({} as Emoji);

				if (emoji.name) {
					el.push(html`<discord-custom-emoji name=${emoji.name} url=${ifDefined(emoji.url)} embed-emoji></discord-custom-emoji>`);
				} else {
					complete += `${word} `;
				}

				if (complete === ' ') {
					el.push(html`<br />`);
				}
			}

			el.push(complete);

			complete = '';
		}

		return el.map((wordOrHtmlTemplate) => {
			if (typeof wordOrHtmlTemplate === 'string') {
				return html`<span>${wordOrHtmlTemplate}</span>`;
			}

			return wordOrHtmlTemplate;
		});
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-embed': DiscordEmbed;
	}
}
