import { css, type CSSResult, html, isServer, LitElement, unsafeCSS } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { when } from 'lit/directives/when.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';

@customElement('discord-media-spoileable-cover')
export class DiscordMediaSpoileableCover extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			--span-bg: hsl(0 calc(1 * 0%) 0% /0.6);
			display: contents;

			.spoiler-container {
				position: absolute;
				inset: 0;
				display: flex;
				align-items: center;
				justify-content: center;
				margin: 0;
				padding: 0;
				border: 0;
				border-radius: inherit;
				background: none;
				color: inherit;
				font: inherit;
				cursor: pointer;
				z-index: 10;

				&:focus-visible {
					outline: 2px solid #00a8fc;
					outline-offset: -2px;
				}

				span {
					color: #fff;
					line-height: 15px;
					height: 15px;
					display: inline-block;
					background-color: var(--span-bg);
					border-radius: 20px;
					cursor: pointer;
					font-size: 13.5px;
					font-weight: 600;
					letter-spacing: 0.5px;
					padding: 8px 12px;
					z-index: 1;
				}
			}
		}
	`;

	/**
	 * The styles that blur the media after the cover while it is not revealed, for a component that
	 * renders the cover inside a wrapper element.
	 *
	 * @param wrapper - The selector of the element the cover is rendered into
	 */
	public static createWrapperStyles(wrapper: string) {
		return DiscordMediaSpoileableCover.coverStyles(
			unsafeCSS(`${wrapper}:has(discord-media-spoileable-cover:not([is-revealed]))`),
			unsafeCSS(`${wrapper}:has(discord-media-spoileable-cover[light-theme='true']:not([is-revealed]))`),
			unsafeCSS(`${wrapper}:hover:has(discord-media-spoileable-cover:not([is-revealed]))`),
			unsafeCSS(`${wrapper}:hover:has(discord-media-spoileable-cover[light-theme='true']:not([is-revealed]))`)
		);
	}

	/**
	 * The same styles for a component that renders the cover directly in its shadow root.
	 *
	 * `:host:has()` would be the direct translation, but Firefox never matches it, so the hidden state
	 * is read from attributes on the host instead: `spoiler`, which the component reflects, and
	 * `spoiler-revealed`, which the cover sets on the host when clicked.
	 */
	public static hostStyles = DiscordMediaSpoileableCover.coverStyles(
		unsafeCSS(':host([spoiler]:not([spoiler-revealed]))'),
		unsafeCSS(':host([spoiler][light-theme]:not([spoiler-revealed]))'),
		unsafeCSS(':host([spoiler]:not([spoiler-revealed]):hover)'),
		unsafeCSS(':host([spoiler][light-theme]:not([spoiler-revealed]):hover)')
	);

	/**
	 * Everything after the cover is hidden, except the fullscreen previewer, which the cover is
	 * revealed before it can open.
	 *
	 * @param hidden - Matches the wrapper while the cover is shown
	 * @param hiddenLight - The same, in the light theme
	 * @param hovered - The same, while hovered
	 * @param hoveredLight - The same, while hovered in the light theme
	 */
	private static coverStyles(hidden: CSSResult, hiddenLight: CSSResult, hovered: CSSResult, hoveredLight: CSSResult) {
		return css`
			${hidden} {
				position: relative;
				--bg: color-mix(in oklab, hsl(233.333 calc(1 * 3.529%) 50% /1) 100%, #000 0%);
				background-color: var(--bg);

				discord-media-spoileable-cover ~ :not(discord-media-fullscreen-previewer) {
					filter: blur(44px);
				}
			}

			${hiddenLight} {
				--bg: color-mix(in oklab, hsl(233.333 calc(1 * 4.225%) 58.235% /1) 100%, #000 0%);

				discord-media-spoileable-cover ~ :not(discord-media-fullscreen-previewer) {
					opacity: 0;
				}
			}

			${hovered} {
				--bg: color-mix(in oklab, hsl(232.5 calc(1 * 4.167%) 62.353% /1) 100%, #000 0%);

				discord-media-spoileable-cover {
					--span-bg: hsl(0 calc(1 * 0%) 0% /0.8784313725490196);
				}
			}

			${hoveredLight} {
				--bg: color-mix(in oklab, hsl(234 calc(1 * 4.274%) 45.882% /1) 100%, #000 0%);
			}
		`;
	}

	@property({ type: Boolean, attribute: 'is-revealed', reflect: true })
	public isRevealed = false;

	public override connectedCallback() {
		super.connectedCallback();
		// What the cover hides stays out of the tab order and away from screen readers until it is
		// revealed: the controls of a file or a container behind it, not only its media.
		if (!isServer && !this.isRevealed) for (const element of this.covered()) element.toggleAttribute('inert', true);
	}

	/**
	 * The elements the cover hides: everything after it, as its styles blur, except the fullscreen
	 * previewer, which opens once it is revealed.
	 */
	private covered(): Element[] {
		const covered: Element[] = [];
		for (let element = this.nextElementSibling; element; element = element.nextElementSibling) {
			if (element.localName !== 'discord-media-fullscreen-previewer') covered.push(element);
		}

		return covered;
	}

	public async handleReveal(_event: Event) {
		// The button goes away once revealed: a keyboard user keeps focus on the media it covered.
		const hadFocus = Boolean(this.shadowRoot?.activeElement);
		for (const element of this.covered()) element.removeAttribute('inert');
		this.isRevealed = true;

		// Lets a component that renders the cover in its own shadow root style its revealed state.
		const root = this.getRootNode();
		if (root instanceof ShadowRoot) root.host.toggleAttribute('spoiler-revealed', true);

		if (!hadFocus) return;
		await this.updateComplete;
		if (root instanceof ShadowRoot && root.host instanceof LitElement) await root.host.updateComplete;
		this.nextFocusable()?.focus();
	}

	/**
	 * The first focusable element after the cover, which is the media it hid. It looks inside shadow
	 * roots too: a file's link is a `discord-link` with its anchor in its own shadow root.
	 */
	private nextFocusable() {
		const selector = 'button:not([inert]), a[href], [tabindex]:not([tabindex="-1"])';
		const find = (root: Element | ShadowRoot): HTMLElement | null => {
			for (const element of root.children) {
				if (element instanceof HTMLElement && element.matches(selector)) return element;
				const found = (element.shadowRoot && find(element.shadowRoot)) || find(element);
				if (found) return found;
			}

			return null;
		};

		for (const element of this.covered()) {
			const target = element instanceof HTMLElement && element.matches(selector) ? element : find(element);
			if (target) return target;
		}

		return null;
	}

	public static inject(isSpoiler = false, lightTheme = false) {
		return html`${when(isSpoiler, () => html`<discord-media-spoileable-cover light-theme=${lightTheme}></discord-media-spoileable-cover>`)}`;
	}

	protected override render() {
		return html`
			${when(
				!this.isRevealed,
				() => html`
					<button type="button" class="spoiler-container" @click=${this.handleReveal}>
						<span>SPOILER</span>
					</button>
				`
			)}
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-media-spoileable-cover': DiscordMediaSpoileableCover;
	}
}
