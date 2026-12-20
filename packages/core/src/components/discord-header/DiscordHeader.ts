import { css, html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { choose } from 'lit/directives/choose.js';

@customElement('discord-header')
export class DiscordHeader extends LitElement {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host > * {
			margin: var(--margin-top, 16px) 0 var(--margin-bottom, 8px);
			font-weight: 600;
			line-height: 1.375em;
		}

		:host([level='1']) > h1 {
			font-size: 1.5rem;
		}

		:host([level='2']) > h2 {
			font-size: 1.25rem;
		}

		:host([level='3']) > h3 {
			font-size: 1rem;
		}

		/* A header that opens its block sits closer to what is above it. :first-child ignores text
		   before the header, so position corrects it. */
		:host([level='1']:first-child:not([position='middle'], [position='last'])) > h1,
		:host([level='2']:first-child:not([position='middle'], [position='last'])) > h2 {
			margin-top: var(--margin-top, 8px);
		}

		:host([level='3']:first-child:not([position='middle'], [position='last'])) > h3 {
			margin-top: var(--margin-top, 4px);
		}
	`;

	/**
	 * The header level, this should be a number between 1 and 3 (inclusive).
	 * If a number outside of this range is provided, an error is thrown.
	 */
	@property({ type: Number, reflect: true })
	public level: 1 | 2 | 3 = 1;

	/**
	 * Where the header is in the text around it, which CSS alone cannot tell when that is plain text.
	 * `discord-text-display` sets it when JavaScript runs.
	 */
	@property({ type: String, reflect: true })
	public position?: 'first' | 'last' | 'middle' | 'only';

	public ensureLevelIsNumber(): void {
		if (this.level && !Number.isNaN(this.level)) {
			this.level = Number(this.level) as typeof this.level;
		}
	}

	public checkLevel() {
		if (this.level < 1 || this.level > 3) {
			throw new RangeError('The level property must be a number between 1 and 3 (inclusive)');
		}
	}

	protected override render() {
		this.ensureLevelIsNumber();
		this.checkLevel();

		return choose(
			this.level,
			[
				[1, () => html`<h1><slot></slot></h1>`],
				[2, () => html`<h2><slot></slot></h2>`],
				[3, () => html`<h3><slot></slot></h3>`]
			],
			() => html`<slot></slot>`
		);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-header': DiscordHeader;
	}
}
