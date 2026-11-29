import { svg } from 'lit';
import { svgIcon } from '../../svg-icon.js';

const svgContent = svg`
	<path d="M4.61241 0L6 0.845294L1.38759 10L0 9.15471L4.61241 0Z" fill="currentColor" />
`;

export default function CommandIcon(props: Record<string, unknown> = {}) {
	return svgIcon(
		{ class: 'discord-command-icon', 'aria-hidden': 'false', width: '6', height: '10', viewBox: '0 0 6 10', fill: 'none' },
		props,
		svgContent
	);
}
