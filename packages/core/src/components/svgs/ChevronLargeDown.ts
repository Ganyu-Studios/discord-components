import { svg } from 'lit';
import { svgIcon } from '../../svg-icon.js';

const svgContent = svg`
	<path fill="currentColor" d="M3.3 8.3a1 1 0 0 1 1.4 0l7.3 7.29 7.3-7.3a1 1 0 1 1 1.4 1.42l-8 8a1 1 0 0 1-1.4 0l-8-8a1 1 0 0 1 0-1.42Z"></path>
`;

export default function ChevronLargeDown(props: Record<string, unknown> = {}) {
	return svgIcon({ 'aria-hidden': 'true', width: '18', height: '18', viewBox: '0 0 24 24' }, props, svgContent);
}
