import { css, html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { when } from 'lit/directives/when.js';
import ChevronLargeDown from '../svgs/ChevronLargeDown.js';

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

	private handleToggle(event: Event) {
		this.expanded = (event.currentTarget as HTMLDetailsElement).open;
	}

	protected override render() {
		return html`
			<details ?open=${this.expanded} @toggle=${this.handleToggle}>
				<summary>
					<div class="discord-collapsible-item-text">
						<div class="discord-collapsible-item-label">${this.label}</div>
						${when(this.description, () => html`<div class="discord-collapsible-item-description">${this.description}</div>`)}
					</div>
					${ChevronLargeDown({ class: 'discord-collapsible-item-chevron' })}
				</summary>
				<div class="discord-collapsible-item-content"><slot></slot></div>
			</details>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-collapsible-item': DiscordCollapsibleItem;
	}
}
