import { svg } from 'lit';
import { svgIcon } from '../../svg-icon.js';

const svgContent = svg`
	<path fill="currentColor" d="M4 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM22 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"></path>
`;

export default function MoreHorizontal(props: Record<string, unknown> = {}) {
	return svgIcon({ 'aria-hidden': 'true', width: '16', height: '16', viewBox: '0 0 24 24' }, props, svgContent);
}
