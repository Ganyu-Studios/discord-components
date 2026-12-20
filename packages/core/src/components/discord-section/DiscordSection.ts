import { createContext, provide } from '@lit/context';
import { css, html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import '../discord-custom-emoji/DiscordCustomEmoji.js';

export const discordSectionWithButton = createContext<boolean>('discord-section-with-button');

/**
 * Text with an accessory at its right: a button, an overflow menu or a thumbnail.
 *
 * With JavaScript the accessory is moved to the `accessory` slot and `text-layout` is set from the
 * children. Server-rendered markup that has to look the same without JavaScript sets both itself.
 */
@customElement('discord-section')
export class DiscordSection extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			display: flow-root;
			/* As wide as a container at most, as in Discord, so the accessory stays next to the text. */
			max-width: 600px;
		}

		.discord-section {
			display: flex;
			gap: 12px;
			justify-content: space-between;
			align-items: flex-start;
		}

		/* The accessory comes first in the shadow tree, as a float has to precede the text. */
		::slotted([slot='accessory']) {
			order: 1;
		}

		:host([text-layout='center']) {
			--justify-content: center;
		}

		:host([text-layout='center']) ::slotted(discord-section-components) {
			align-self: stretch;
		}

		:host([text-layout='wrap']) {
			--discord-section-text-display: block;
		}

		:host([text-layout='wrap']) .discord-section {
			display: flow-root;
			/* Takes back the space under the accessory when the text does not reach it. */
			margin-bottom: -4px;
		}

		:host([text-layout='wrap']) ::slotted([slot='accessory']) {
			float: right;
			margin: 0 0 4px 12px;
		}

		:host([text-layout='wrap']) ::slotted(discord-section-components) {
			/* Text that is taller than a button leaves the 4px under the button, as Discord does. */
			min-height: 36px;
			padding-bottom: 4px;
		}
	`;

	/**
	 * How the text sits next to the accessory: `wrap` flows around it, `center` is for a single text
	 * next to a button. Set from the children when JavaScript runs, which also changes `center` to
	 * `wrap` while the text is taller than the button.
	 */
	@property({ type: String, reflect: true, attribute: 'text-layout' })
	public textLayout?: 'center' | 'wrap';

	@provide({ context: discordSectionWithButton })
	public hasButton = false;

	private resizeObserver?: ResizeObserver;

	private handleSlotChange() {
		this.hasButton = Boolean(this.querySelector('discord-button, discord-overflow-menu'));
		this.observeText();

		for (const child of this.children) {
			if (!child.slot && child.localName !== 'discord-section-components') child.slot = 'accessory';
		}
	}

	/* The only text of a section with a button, and that button. */
	private get textAndButton() {
		const components = this.querySelector('discord-section-components');
		const button = this.querySelector('discord-button, discord-overflow-menu');
		const text = components?.firstElementChild;
		return button && text && components.childElementCount === 1 ? { button, text } : undefined;
	}

	private observeText() {
		this.resizeObserver?.disconnect();
		const elements = this.textAndButton;

		if (!elements) {
			this.textLayout = 'wrap';
			return;
		}

		this.textLayout ??= 'center';
		this.resizeObserver ??= new ResizeObserver(() => this.fitText());
		this.resizeObserver.observe(elements.text);
		this.resizeObserver.observe(elements.button);
	}

	/**
	 * The text has the same width beside the button in both layouts, so the result does not depend on
	 * the current one and cannot alternate.
	 */
	private fitText() {
		const elements = this.textAndButton;

		/* Another text was added. */
		if (!elements) {
			this.observeText();
			return;
		}

		const buttonHeight = elements.button.getBoundingClientRect().height;
		if (!buttonHeight) return;

		const layout = elements.text.getBoundingClientRect().height > buttonHeight + 0.5 ? 'wrap' : 'center';
		if (layout === this.textLayout) return;

		/* The change resizes the text, which the observer would report as a loop in this frame. */
		this.resizeObserver?.disconnect();
		this.textLayout = layout;
		requestAnimationFrame(() => {
			if (this.isConnected) this.observeText();
		});
	}

	public override connectedCallback() {
		super.connectedCallback();
		if (this.hasUpdated) this.observeText();
	}

	public override disconnectedCallback() {
		super.disconnectedCallback();
		this.resizeObserver?.disconnect();
	}

	/* The slots of server-rendered markup are already filled, so they may not fire slotchange. */
	protected override firstUpdated() {
		this.handleSlotChange();
	}

	protected override render() {
		return html`<div class="discord-section"><slot name="accessory"></slot><slot @slotchange=${this.handleSlotChange}></slot></div>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-section': DiscordSection;
	}
}
