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
			min-height: 40px;
			padding-bottom: 4px;
			/* A container as wide as its content would not count the float, and leave the text no room
			   next to it. While that width is worked out, width is auto and the margin adds the space of
			   the accessory; once it is known, width wins and the margin is ignored. The browser sets the
			   space; the default is that of a thumbnail. */
			box-sizing: border-box;
			width: 100%;
			margin-right: var(--discord-section-accessory-space, 97px);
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

	/* The last size of the observed elements, as the observer reports it, so nothing forces a layout. */
	private readonly sizes = new WeakMap<Element, ResizeObserverSize>();

	private handleSlotChange() {
		this.hasButton = Boolean(this.querySelector('discord-button, discord-overflow-menu'));
		this.observeParts();

		for (const child of this.children) {
			if (!child.slot && child.localName !== 'discord-section-components') child.slot = 'accessory';
		}
	}

	private get accessory() {
		return [...this.children].find((child) => child.localName !== 'discord-section-components');
	}

	/* The only text of a section with a button, which is centered on it while it is not taller. */
	private get textBesideButton() {
		const components = this.querySelector('discord-section-components');
		return this.hasButton && components?.childElementCount === 1 ? components.firstElementChild : null;
	}

	private observeParts() {
		this.resizeObserver?.disconnect();
		const { accessory, textBesideButton: text } = this;

		if (text) this.textLayout ??= 'center';
		else this.textLayout = 'wrap';
		if (!accessory) return;

		this.resizeObserver ??= new ResizeObserver((entries) => {
			for (const { target, borderBoxSize } of entries) this.sizes.set(target, borderBoxSize[0]);
			this.fitParts();
		});
		this.resizeObserver.observe(accessory);
		if (text) this.resizeObserver.observe(text);
	}

	/**
	 * The text has the same width beside the button in both layouts, so the result does not depend on
	 * the current one and cannot alternate.
	 */
	private fitParts() {
		const { accessory, textBesideButton: text } = this;
		const size = accessory && this.sizes.get(accessory);
		if (!size?.blockSize) return;

		const textHeight = text && this.sizes.get(text)?.blockSize;
		const layout = text && (textHeight ?? 0) <= size.blockSize + 0.5 ? 'center' : 'wrap';
		const space = `${size.inlineSize + 12}px`;
		const { style } = this.renderRoot.querySelector<HTMLElement>('.discord-section')!;
		if (layout === this.textLayout && space === style.getPropertyValue('--discord-section-accessory-space')) return;

		/* The change resizes the text, which the observer would report as a loop in this frame. */
		this.resizeObserver?.disconnect();
		this.textLayout = layout;
		style.setProperty('--discord-section-accessory-space', space);
		requestAnimationFrame(() => {
			if (this.isConnected) this.observeParts();
		});
	}

	public override connectedCallback() {
		super.connectedCallback();
		if (this.hasUpdated) this.observeParts();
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
