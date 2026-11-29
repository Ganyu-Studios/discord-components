import { html, nothing, type SVGTemplateResult } from 'lit';
import { spread } from './spread.js';

/**
 * The attributes an icon binds one by one. Server rendering skips element directives such as
 * `spread`, so an icon that only spread its props lost its class, style and size until the client
 * bundle loaded, and rendered at its native size without JavaScript.
 */
const BOUND = new Set(['class', 'style', 'width', 'height', 'viewBox', 'fill', 'role', 'aria-hidden', 'aria-label', 'title', 'alt']);

/**
 * Render an icon's `<svg>` element.
 *
 * @param defaults - The icon's own attributes
 * @param props - What the caller passed, which overrides the defaults as `spread` did
 * @param content - The SVG's children
 */
export function svgIcon(defaults: Record<string, string>, props: Record<string, unknown> | undefined, content: SVGTemplateResult) {
	const attributes: Record<string, unknown> = { ...defaults };
	const rest: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(props ?? {})) {
		if (BOUND.has(key)) attributes[key] = value;
		else rest[key] = value;
	}

	const attribute = (name: string) => attributes[name] ?? nothing;

	// One line, so server-rendered markup carries no line breaks in every icon's tag.
	// prettier-ignore
	return html`<svg class=${attribute('class')} style=${attribute('style')} width=${attribute('width')} height=${attribute('height')} viewBox=${attribute('viewBox')} fill=${attribute('fill')} role=${attribute('role')} aria-hidden=${attribute('aria-hidden')} aria-label=${attribute('aria-label')} title=${attribute('title')} alt=${attribute('alt')} ${spread(rest)}>${content}</svg>`;
}
