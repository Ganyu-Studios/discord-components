import { svg } from 'lit';
import { svgIcon } from '../../svg-icon.js';

const svgContent = svg`
	<path fill="currentColor" d="M6 4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H6ZM15 4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3Z"></path>
`;

export default function AudioVideoPauseIcon(props: Record<string, unknown> = {}) {
	return svgIcon({ 'aria-hidden': 'true', role: 'img', width: '16', height: '16', fill: 'none', viewBox: '0 0 24 24' }, props, svgContent);
}
