import { css, html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { when } from 'lit/directives/when.js';
import ChevronLargeDown from '../svgs/ChevronLargeDown.js';

/* The items waiting to be measured, all in the same frame so they cause a single layout. */
const pending = new Set<DiscordCollapsibleItem>();

function measurePending() {
	const items = [...pending].filter((item) => item.isConnected);
	pending.clear();

	for (const item of items) item.measuring = true;
	const widths = items.map((item) => item.contentWidth);
	for (const item of items) item.measuring = false;
	for (const [index, item] of items.entries()) item.contentWidth = widths[index];
}

/**
 * An item of a `discord-collapsible`: a label that shows or hides the components in it.
 *
 * It is a `<details>`, so server-rendered markup opens and closes without JavaScript, and the
 * browser's find in page reaches the components of a closed item.
 */
@customElement('discord-collapsible-item')
export class DiscordCollapsibleItem extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			display: block;
			min-width: 0;
		}

		summary {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 8px;
			border-radius: 4px;
			cursor: pointer;
			list-style: none;
			user-select: none;

			&::-webkit-details-marker {
				display: none;
			}

			&:focus-visible {
				outline: 2px solid #00a8fc;
				outline-offset: 2px;
			}
		}

		.discord-collapsible-item-text {
			min-width: 0;
		}

		.discord-collapsible-item-label,
		.discord-collapsible-item-description {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			overflow: hidden;
			overflow-wrap: anywhere;
		}

		.discord-collapsible-item-label {
			-webkit-line-clamp: 1;
			font-size: 14px;
			font-weight: 500;
			line-height: 18px;
		}

		.discord-collapsible-item-description {
			-webkit-line-clamp: 2;
			font-size: 12px;
			line-height: 16px;
			color: var(--discord-collapsible-description-color, #abacb2);
		}

		.discord-collapsible-item-chevron {
			flex-shrink: 0;
			color: var(--discord-collapsible-chevron-color, #fff);
			transform: rotate(-90deg);
		}

		details[open] .discord-collapsible-item-chevron {
			transform: none;
		}

		/* The content of a closed item has no size, and a container fits its content, so it would resize
		   when an item opens or closes. This empty line is as wide as the content, and can still break,
		   so it does not stop the container from shrinking. The browser sets the width. */
		.discord-collapsible-item-width::before {
			content: '. .';
			display: block;
			height: 0;
			overflow: hidden;
			visibility: hidden;
			font-size: 0;
			word-spacing: var(--discord-collapsible-item-width, 600px);
		}

		.measuring {
			&::details-content {
				content-visibility: visible;
				transition: none;
			}

			.discord-collapsible-item-content {
				width: max-content;
			}
		}

		.discord-collapsible-item-content {
			display: flex;
			flex-direction: column;
			row-gap: 8px;
			padding-top: 8px;
		}

		::slotted(discord-file-attachment) {
			--media-item-container-margin-top: 0px;
			padding-top: 0;
			padding-bottom: 0;
		}

		/* Browsers without interpolate-size open and close at once. */
		details::details-content {
			interpolate-size: allow-keywords;
			overflow: clip;
			contain: layout;
		}

		details:not([open])::details-content {
			block-size: 0;
		}

		@media (prefers-reduced-motion: no-preference) {
			.discord-collapsible-item-chevron {
				transition: transform 0.2s ease-out;
			}

			details::details-content {
				transition: block-size, content-visibility;
				transition-duration: 0.2s;
				transition-timing-function: ease-in-out;
				transition-behavior: allow-discrete;
			}
		}
	`;

	/**
	 * The text to click, cut to one line.
	 */
	@property({ type: String })
	public label = '';

	/**
	 * The text under the label, cut to two lines.
	 */
	@property({ type: String })
	public description: string;

	/**
	 * Whether the item is open. Follows the user opening and closing it.
	 */
	@property({ type: Boolean, reflect: true })
	public expanded = false;

	/**
	 * @internal
	 */
	public set measuring(value: boolean) {
		this.renderRoot.querySelector('details')?.classList.toggle('measuring', value);
	}

	/**
	 * @internal
	 */
	public get contentWidth() {
		return this.renderRoot.querySelector('.discord-collapsible-item-content')?.getBoundingClientRect().width ?? 0;
	}

	/**
	 * @internal
	 */
	public set contentWidth(width: number) {
		if (!width) return;
		const element = this.renderRoot.querySelector<HTMLElement>('.discord-collapsible-item-width');
		element?.style.setProperty('--discord-collapsible-item-width', `${Math.ceil(width)}px`);
	}

	private queueMeasure() {
		if (pending.size === 0) requestAnimationFrame(measurePending);
		pending.add(this);
	}

	/* The slots of server-rendered markup are already filled, so they may not fire slotchange. */
	protected override async firstUpdated() {
		this.queueMeasure();
		await document.fonts?.ready;
		this.queueMeasure();
	}

	private handleToggle(event: Event) {
		this.expanded = (event.currentTarget as HTMLDetailsElement).open;
	}

	protected override render() {
		return html`
			<div class="discord-collapsible-item-width"></div>
			<details ?open=${this.expanded} @toggle=${this.handleToggle}>
				<summary>
					<div class="discord-collapsible-item-text">
						<div class="discord-collapsible-item-label">${this.label}</div>
						${when(this.description, () => html`<div class="discord-collapsible-item-description">${this.description}</div>`)}
					</div>
					${ChevronLargeDown({ class: 'discord-collapsible-item-chevron' })}
				</summary>
				<div class="discord-collapsible-item-content"><slot @slotchange=${this.queueMeasure}></slot></div>
			</details>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-collapsible-item': DiscordCollapsibleItem;
	}
}
