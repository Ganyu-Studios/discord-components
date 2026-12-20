import { createContext, provide } from '@lit/context';
import { css, html, LitElement, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { choose } from 'lit/directives/choose.js';
import { type CloseFullScreenEventDetail, type OpenInFullScreenEventDetail } from '../_private/mediaGalleryFullScreenContext.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';
import type { DiscordMediaGalleryItem } from '../discord-media-gallery-item/DiscordMediaGalleryItem.js';

export const mediaItemsContext = createContext<DiscordMediaGalleryItem[]>(Symbol('media-items-list'));

@customElement('discord-media-gallery')
export class DiscordMediaGallery extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			width: fit-content;
			max-width: 100%;
			height: fit-content;
			/* The width in pixels, without the unit: attachments set another one. Each group below gives its
			   items the size they have at that width, and the items keep those proportions when narrower. */
			--gallery-width: var(--discord-media-gallery-width, 600);
		}

		.discord-media-gallery-wrapper {
			display: flex;
			flex-direction: column;
			gap: 4px;
			border-radius: 8px;
			overflow: hidden;
			/* A definite width. As min(100%, 600px) it depended on the host, which is fit-content and so
			   depends on it: a cycle each engine resolved its own way, down to 8px for six images in Firefox. */
			width: calc(var(--gallery-width) * 1px);
			max-width: 100%;
		}

		::slotted(discord-media-gallery-item) {
			flex: 1 1 0;
			min-width: 0;
			min-height: 0;
		}

		.discord-media-gallery-one {
			display: flex;
			max-height: 280px;
			--item-width: var(--gallery-width);
			--item-height: 350;
		}

		.discord-media-gallery-two {
			display: flex;
			gap: 4px;
			max-height: 280px;
			--item-width: calc((var(--gallery-width) - 4) / 2);
			--item-height: var(--item-width);
		}

		.discord-media-gallery-three {
			display: flex;
			gap: 4px;
			max-height: 350px;
			--item-width: calc((var(--gallery-width) - 4) * 2 / 3);
			--item-height: 350;

			slot[name='media-1']::slotted(discord-media-gallery-item) {
				flex-grow: 2;
			}
		}

		.discord-media-gallery-three-column {
			display: flex;
			flex: 1 1 0;
			flex-direction: column;
			gap: 4px;
			min-width: 0;
			--item-width: calc((var(--gallery-width) - 4) / 3);
			--item-height: 173;

			::slotted(discord-media-gallery-item) {
				flex-basis: auto;
			}
		}

		.discord-media-gallery-four {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: repeat(2, minmax(0, 1fr));
			gap: 4px;
			max-height: 350px;
			--item-width: calc((var(--gallery-width) - 4) / 2);
			--item-height: 173;
		}

		.discord-media-gallery-row {
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 4px;
			--item-ratio: auto;

			/* On the item itself: WebKit keeps the height of the row when the page gets narrower otherwise. */
			::slotted(discord-media-gallery-item) {
				aspect-ratio: 1;
			}
		}

		.discord-media-gallery-single::slotted(discord-media-gallery-item) {
			display: inline-flex;
			width: fit-content;
			height: fit-content;
			border-radius: 8px;
			max-width: min(100%, calc(var(--gallery-width) * 1px));
			--item-ratio: auto;
			--img-position: static;
			/* Its own width, see the item. */
			--img-width: initial;
			--img-height: auto;
			--img-max-width: 100%;
			--img-max-height: 350px;
		}

		.open-in-fullscreen-container {
			display: grid;
			/* One column as wide as the host, so the wrapper's max-width: 100% caps it on narrow screens. */
			grid-template-columns: minmax(0, 1fr);
		}
	`;

	public constructor() {
		super();
		this.setFullScreenSlotTarget = this.setFullScreenSlotTarget.bind(this);
	}

	/**
	 * How many items the gallery lays out. Counted from the children in the browser; set it (and each item's
	 * `slot="media-N"`) in the markup to get the right layout before that, e.g. when server-rendered.
	 */
	@property({ type: Number })
	public size = 0;

	@provide({ context: mediaItemsContext })
	public mediaItems: DiscordMediaGalleryItem[];

	@state()
	public currentSlot = 0;

	@state()
	public isOpen = false;

	public setFullScreenSlotTarget(event: CustomEvent<OpenInFullScreenEventDetail>) {
		this.currentSlot = event.detail.slot;
		this.isOpen = true;
	}

	private handleCloseFullScreen(_: CustomEvent<CloseFullScreenEventDetail>) {
		this.isOpen = false;
		this.currentSlot = 0;
	}

	protected override updated(changed: PropertyValues) {
		if (changed.has('mediaItems')) return;

		const items = [...this.querySelectorAll('discord-media-gallery-item')] as DiscordMediaGalleryItem[];

		// A size given in the markup still needs the items collected, for the fullscreen previewer.
		if (this.size === items.length && this.mediaItems?.length === items.length) return;
		this.size = items.length;

		for (const [idx, item] of items.entries()) item.setAttribute('slot', `media-${idx + 1}`);

		this.mediaItems = items;
	}

	private slots(from: number, to: number) {
		return Array.from({ length: to - from + 1 }, (_, index) => html`<slot name="media-${from + index}"></slot>`);
	}

	protected override render() {
		const { size } = this;
		// Rows of three under whatever goes first: nothing, one item, two items, or a layout of its own.
		const first = size === 3 || size === 4 ? size : size % 3;

		const base =
			size < 1 || size > 10
				? html`<discord-header>Invalid Media Gallery, items must be in 1-10 range.</discord-header>`
				: size === 1
					? html`<slot name="media-1" class="discord-media-gallery-single"></slot>`
					: html`<div class="discord-media-gallery-wrapper">
							${choose(first, [
								[1, () => html`<div class="discord-media-gallery-one">${this.slots(1, 1)}</div>`],
								[2, () => html`<div class="discord-media-gallery-two">${this.slots(1, 2)}</div>`],
								[
									3,
									() =>
										html`<div class="discord-media-gallery-three">
											${this.slots(1, 1)}
											<div class="discord-media-gallery-three-column">${this.slots(2, 3)}</div>
										</div>`
								],
								[4, () => html`<div class="discord-media-gallery-four">${this.slots(1, 4)}</div>`]
							])}
							${Array.from(
								{ length: (size - first) / 3 },
								(_, row) => html`<div class="discord-media-gallery-row">${this.slots(first + row * 3 + 1, first + row * 3 + 3)}</div>`
							)}
						</div>`;

		return html`
			<div @open-in-full-screen=${this.setFullScreenSlotTarget} class="open-in-fullscreen-container">${base}</div>
			<discord-media-fullscreen-previewer
				@close-full-screen=${this.handleCloseFullScreen}
				.currentSlot=${this.currentSlot}
				.isOpen=${this.isOpen}
			></discord-media-fullscreen-previewer>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-media-gallery': DiscordMediaGallery;
	}
}
