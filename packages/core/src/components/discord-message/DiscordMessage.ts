import { consume, createContext, provide } from '@lit/context';
import { css, html, isServer, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { when } from 'lit/directives/when.js';
import { avatars, profiles } from '../../config.js';
import type { DiscordTimestamp, LightTheme, Profile } from '../../types.js';
import { dateFormatter, handleTimestamp } from '../../util.js';
import '../discord-author-info/DiscordAuthorInfo.js';
import { forwardedMessageContext } from '../discord-forwarded-message/DiscordForwardedMessage.js';
import type { DiscordMention } from '../discord-mention/DiscordMention.js';
import { messagesCompactMode, messagesLightTheme, messagesNoBackground } from '../discord-messages/DiscordMessages.js';
import Ephemeral from '../svgs/Ephemeral.js';

export const messageProfile = createContext<Profile | undefined>(Symbol('message-profile'));
export const messageTimestamp = createContext<string | undefined>(Symbol('message-timestamp'));

@customElement('discord-message')
export class DiscordMessage extends LitElement implements LightTheme {
	/**
	 * @internal
	 */
	public static override readonly styles = css`
		:host {
			color: #f3f3f4;
			display: flex;
			flex-direction: column;
			font-size: 0.9em;
			font-family: 'gg sans', 'Noto Sans', Whitney, 'Helvetica Neue', Helvetica, Roboto, Arial, sans-serif;

			position: relative;
			word-wrap: break-word;
			-webkit-user-select: text;
			-moz-user-select: text;
			-ms-user-select: text;
			user-select: text;
			-webkit-box-flex: 0;
			-ms-flex: 0 0 auto;
			flex: 0 0 auto;
			min-height: 1.375rem;
			/* A forward sets these to 0, as the is-in-forwarded-message attribute does once the context resolves. */
			padding-left: var(--discord-message-padding-left, 1em);
			padding-right: var(--discord-message-padding-right, 48px);
			margin-top: inherit;
			margin-bottom: inherit;
			line-height: 16px;
		}

		:host([is-in-forwarded-message]) {
			padding-left: 0;
			padding-right: 0;
		}

		.discord-message-inner {
			display: flex;
			position: relative;
			-webkit-box-flex: 0;
			-ms-flex: 0 0 auto;
			flex: 0 0 auto;
		}

		.discord-message-inner-center {
			align-items: center;
		}

		:host([message-body-only]) {
			margin-top: 0px !important;
			padding-top: 0.125rem !important;
			padding-bottom: 0.0625rem !important;
		}

		:host([highlight]),
		:host([ephemeral]) {
			padding-right: 5px;
			position: relative;
		}

		:host([highlight])::before,
		:host([ephemeral])::before {
			content: '';
			position: absolute;
			display: block;
			top: 0;
			left: 0;
			bottom: 0;
			pointer-events: none;
			width: 2px;
		}

		:host([highlight]) {
			background-color: rgba(250, 166, 26, 0.1);
		}

		:host([highlight][light-theme]) {
			background-color: rgba(250, 166, 26, 0.1);
		}

		:host([highlight])::before {
			background-color: #faa61a;
		}

		:host([light-theme][highlight])::before {
			background-color: #af7615;
		}

		:host([ephemeral]) {
			background-color: rgba(88, 101, 242, 0.05);
		}

		:host([ephemeral]:hover) {
			background-color: rgba(88, 101, 242, 0.1);
		}

		:host([ephemeral])::before {
			background-color: #5865f2;
		}

		:host([light-theme]) {
			color: #2e3338;
			border-color: #eceeef;
			--message-hover-background-color: color-mix(
				in oklab,
				hsl(240 calc(1 * 4%) 60.784% /0.12156862745098039) 100%,
				hsl(0 0% 0% /0.12156862745098039) 0%
			);
		}

		.discord-author-avatar {
			margin-right: 16px;
			margin-top: 5px;
			min-width: 40px;
			z-index: 1;
			display: flex;
		}

		.discord-author-avatar img {
			width: 40px;
			height: 40px;
			border-radius: 50%;
			cursor: pointer;
		}

		/* Discord draws the decoration 1.2 times the avatar's size, centered on it. */
		.discord-author-avatar {
			position: relative;
		}

		.discord-author-avatar img.discord-author-avatar-decoration {
			position: absolute;
			top: -4px;
			left: -4px;
			width: 48px;
			height: 48px;
			border-radius: 0;
			pointer-events: none;
		}

		.discord-message-timestamp {
			color: #72767d;
			font-size: 12px;
			margin-left: 3px;
		}

		.discord-message-body-only-indent {
			width: 56px;
		}

		/* The hover timestamp in the gutter of a message without a header, which a forward hides. */
		.discord-message-timestamp-hover {
			display: var(--discord-message-gutter-display, block);
		}

		:host(:hover) .discord-message-timestamp-hover::before {
			content: attr(datetime);
		}

		:host([light-theme]) .discord-message-timestamp {
			color: #747f8d;
		}

		.discord-message-edited {
			color: #72767d;
			font-size: 10px;
		}

		:host([light-theme]) .discord-message-edited {
			color: #99aab5;
		}

		/* Without text, Discord puts "(edited)" under the embeds and components instead. */
		.discord-message-edited-end {
			display: block;
			margin-top: 4px;
		}

		.discord-message-content {
			/* Grow into the row but never past it: without min-width a wide child (an embed, a file,
			   a long link) sets the minimum width and pushes the page sideways on small screens. */
			flex: 1 1 auto;
			min-width: 0;
			width: 100%;
			line-height: 160%;
			font-weight: normal;
			padding-top: 2px;
		}

		.discord-message-body {
			font-size: 1rem;
			font-weight: 400;
			word-break: break-word;
			overflow-wrap: anywhere;
			position: relative;
		}

		:host([light-theme]) .discord-message-timestamp,
		:host([compact-mode]) .discord-message:hover .discord-message-timestamp {
			color: #99aab5;
		}

		:host([light-theme][compact-mode]).discord-message-timestamp {
			color: #d1d9de;
		}

		:host([compact-mode]) .discord-message-timestamp {
			display: inline-block;
			width: 3.1rem;
			text-align: right;
			font-size: 0.6875rem;
			line-height: 1.375rem;
			margin-right: 0.375rem;
			margin-left: 0;
			text-indent: 0;
		}

		:host([compact-mode]) .discord-message-body {
			line-height: 1.375rem;
			padding-left: 10px;
			margin-left: -6px;
		}

		:host([compact-mode]) .discord-message-compact-indent {
			padding-left: 10px;
		}

		.discord-message-compact-indent {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}

		/* Without text above them, the components sit right under the author. */
		:host([no-text]) ::slotted([slot='components']) {
			--discord-components-column-margin-top: 0px;
		}

		:host .discord-message-markup {
			font-size: 1rem;
			line-height: 1.375rem;
			word-wrap: break-word;
			user-select: text;
			font-weight: 400;
			display: inline;
			/* white-space: pre-wrap; */
		}

		:host(:hover) {
			background-color: var(--message-hover-background-color, #3a3b41);
		}

		:host([highlight]:hover) {
			background-color: hsl(40 calc(1 * 86.4%) 56.9%/0.08);
		}

		:host([has-thread]):after {
			width: 2rem;
			left: 2.2rem;
			top: 3.2rem;
			border-left: 2px solid #4f545c !important;
			border-bottom: 2px solid #4f545c !important;
			border-bottom-left-radius: 8px !important;
			bottom: 29px;
			content: '';
			position: absolute;
		}

		:host([light-theme][has-Thread]):after {
			border-color: #747f8d !important;
		}

		.discord-message-ephemeral {
			margin-top: 4px;
			font-size: 12px;
			font-weight: 400;
			color: #72767d;
		}

		:host([light-theme]) .discord-message-ephemeral {
			color: #747f8d;
		}

		.discord-message-ephemeral .discord-message-ephemeral-link {
			color: #00aff4;
			font-weight: 500;
			cursor: pointer;
		}

		.discord-message-ephemeral .discord-message-ephemeral-link:hover {
			text-decoration: underline;
		}

		.discord-message-ephemeral .discord-message-ephemeral-icon {
			margin-right: 4px;
			vertical-align: text-bottom;
		}

		.bold-timestamp {
			font-weight: 600;
		}

		slot[name='embeds']::slotted(discord-media-gallery:not(:last-child)) {
			margin-bottom: 4px;
		}
	`;

	/**
	 * The id of the profile data to use.
	 */
	@property()
	public profile: string | undefined = undefined;

	/**
	 * The message author's username.
	 *
	 * @defaultValue 'User'
	 */
	@property()
	public author: string | undefined = 'User';

	/**
	 * The message author's avatar. Can be an avatar shortcut, relative path, or external link.
	 */
	@property()
	public avatar: string | undefined = undefined;

	/**
	 * The image drawn around the author's avatar, such as a Discord avatar decoration.
	 */
	@property({ attribute: 'avatar-decoration' })
	public avatarDecoration: string | undefined = undefined;

	/**
	 * Whether the message author is a bot or not.
	 * Only works if `server` and `officialApp` is `false` or `undefined`.
	 */
	@property({ type: Boolean })
	public bot = false;

	/**
	 * Whether the message author is a server crosspost webhook or not.
	 * Only works if `bot` and `officialApp` is `false` or `undefined`.
	 */
	@property({ type: Boolean })
	public server = false;

	/**
	 * Whether the message author is official app.
	 * Only works if `bot` and `server` is `falns`
	 */
	@property({ type: Boolean, attribute: 'official-app' })
	public officialApp = false;

	/**
	 * Whether the bot is verified or not.
	 * Only works if `bot` is `true`
	 */
	@property({ type: Boolean })
	public verified = false;

	/**
	 * Whether the author is the original poster.
	 */
	@property({ type: Boolean })
	public op = false;

	/**
	 * Whether the message has been edited or not.
	 */
	@property({ type: Boolean })
	public edited = false;

	/**
	 * Whether the message has no text of its own, only attachments, embeds or components. Server
	 * rendering cannot see the children, so it uses this to put "(edited)" under them, as Discord does,
	 * and to leave no gap between the author and the components. In the browser the children decide.
	 */
	@property({ type: Boolean, reflect: true, attribute: 'no-text' })
	public noText = false;

	/**
	 * The message author's primary role color. Can be any [CSS color value](https://www.w3schools.com/cssref/css_colors_legal.asp).
	 */
	@property({ attribute: 'role-color' })
	public roleColor: string | undefined = undefined;

	/**
	 * The message author's role icon URL.
	 */
	@property({ attribute: 'role-icon' })
	public roleIcon: string | undefined = undefined;

	/**
	 * The name of the role to use as alternative image text.
	 */
	@property({ attribute: 'role-name' })
	public roleName: string | undefined = undefined;

	/**
	 * The clan's tag icon URL.
	 */
	@property({ attribute: 'clan-icon' })
	public clanIcon: string | undefined = undefined;

	/**
	 * The name of the clan you are part of
	 */
	@property({ attribute: 'clan-tag' })
	public clanTag: string | undefined = undefined;

	/**
	 * Whether to highlight this message.
	 */
	@property({ type: Boolean, reflect: true })
	public highlight = false;

	/**
	 * Whether to make this message ephemeral.
	 */
	@property({ type: Boolean, reflect: true })
	public ephemeral = false;

	@provide({ context: messageTimestamp })
	@property({ type: String, attribute: 'raw-timestamp' })
	public rawTimestamp: string = new Date().toISOString();

	/**
	 * The timestamp to use for the message date.
	 *
	 * if {@link DiscordMessage.messageBodyOnly} is `true`, this will be shown in the gutter before the message on hover.
	 */
	@property({
		type: String,
		converter: (value) => handleTimestamp(value, false, false),
		attribute: true
	})
	public timestamp: DiscordTimestamp = new Date();

	/**
	 * Whether to use 24-hour format for the timestamp.
	 */
	@property({ type: Boolean, attribute: 'twenty-four' })
	public twentyFour = false;

	@property({ type: Boolean, attribute: 'message-body-only' })
	public messageBodyOnly = false;

	@consume({ context: messagesLightTheme })
	@property({ type: Boolean, reflect: true, attribute: 'light-theme' })
	public lightTheme = false;

	@consume({ context: messagesCompactMode })
	@property({ type: Boolean, reflect: true, attribute: 'compact-mode' })
	public compactMode = false;

	@consume({ context: messagesNoBackground })
	@property({ type: Boolean, reflect: true, attribute: 'no-background' })
	public noBackground = false;

	@property({ type: Boolean, reflect: true, attribute: 'has-thread' })
	public hasThread = false;

	@property({ reflect: false, attribute: 'dismiss-message-clicked' })
	public dismissMessageClicked: () => void = () => {};

	protected override willUpdate(): void {
		// children are only inspectable on the client; during SSR the light DOM is streamed as-is.
		if (isServer) return;

		this.noText = !this.hasText();
		this.hasThread = Array.from(this.children).some((child): boolean => child.tagName.toLowerCase() === 'discord-thread');
		this.highlight =
			this.highlight ||
			Array.from(this.children).some(
				(child): boolean =>
					child.tagName.toLowerCase() === 'discord-mention' &&
					child.hasAttribute('highlight') &&
					((child as DiscordMention).type === 'user' || (child as DiscordMention).type === 'role')
			);
	}

	private handleSpaceToDismissMessage(event: KeyboardEvent) {
		if (event.code === 'Space') {
			event.preventDefault();
			event.stopPropagation();

			this.dismissMessageClicked?.();
		}
	}

	@provide({ context: messageProfile })
	public resolvedProfile?: Profile;

	@consume({ context: forwardedMessageContext, subscribe: true })
	@property({ type: Boolean, reflect: true, attribute: 'is-in-forwarded-message' })
	public isInForwardedMessage = false;

	protected override render() {
		const defaultData: Profile = {
			author: this.author,
			avatarDecoration: this.avatarDecoration,
			bot: this.bot,
			officialApp: this.officialApp,
			verified: this.verified,
			server: this.server,
			op: this.op,
			roleColor: this.roleColor,
			roleIcon: this.roleIcon,
			clanIcon: this.clanIcon,
			clanTag: this.clanTag,
			roleName: this.roleName
		};

		const profileData: Profile = ((this.profile !== undefined && Reflect.get(profiles, this.profile)) as Profile) || {};
		const profile: Profile = { ...defaultData, ...profileData, avatar: this.resolveAvatar(profileData.avatar ?? this.avatar) };

		this.resolvedProfile = profile;

		const computedTimestamp = handleTimestamp(this.timestamp, this.compactMode, this.twentyFour) ?? undefined;

		return html`
			<slot name="reply"></slot>
			<div
				class=${classMap({
					'discord-message-inner': true,
					'discord-message-inner-center': this.messageBodyOnly
				})}
			>
				${when(
					this.compactMode && !this.messageBodyOnly,
					() => html`<time datetime="${ifDefined(computedTimestamp)}" class="discord-message-timestamp">${computedTimestamp}</time>`,
					() => null
				)}
				${when(
					this.messageBodyOnly && !this.isInForwardedMessage,
					() =>
						html`<time
							datetime="${ifDefined(computedTimestamp)}"
							class=${classMap({
								'discord-message-timestamp': true,
								'discord-message-timestamp-hover': true,
								'discord-message-body-only-indent': !this.compactMode
							})}
						></time>`,
					() => null
				)}
				${when(
					this.compactMode || this.messageBodyOnly || this.isInForwardedMessage,
					() => null,
					() =>
						html`<div class="discord-author-avatar">
							<img src="${ifDefined(profile.avatar)}" alt="${ifDefined(profile.author)}" />
							${when(
								profile.avatarDecoration,
								() =>
									html`<img
										class="discord-author-avatar-decoration"
										src="${profile.avatarDecoration!}"
										alt=""
										aria-hidden="true"
									/>`
							)}
						</div>`
				)}

				<div class="discord-message-content">
					${when(
						this.compactMode || this.messageBodyOnly || this.isInForwardedMessage,
						() => null,
						() => html`
							<discord-author-info
								author=${profile.author ?? ''}
								?bot=${profile.bot ?? false}
								?server=${profile.server ?? false}
								?official-app=${profile.officialApp ?? false}
								?verified=${profile.verified ?? false}
								?op=${profile.op ?? false}
								role-color=${profile.roleColor ?? ''}
								role-icon=${profile.roleIcon ?? ''}
								role-name=${profile.roleName ?? ''}
								clan-icon=${profile.clanIcon ?? ''}
								clan-tag=${profile.clanTag ?? ''}
							></discord-author-info
							><time datetime="${ifDefined(computedTimestamp)}" class="discord-message-timestamp bold-timestamp"
								>${dateFormatter(this.rawTimestamp, false, true)}
							</time>
						`
					)}
					<div class="discord-message-body">
						${when(
							this.compactMode,
							() =>
								html`<discord-author-info
									author=${profile.author ?? ''}
									?bot=${profile.bot ?? false}
									?server=${profile.server ?? false}
									?official-app=${profile.officialApp ?? false}
									?verified=${profile.verified ?? false}
									?op=${profile.op ?? false}
									role-color=${profile.roleColor ?? ''}
									role-icon=${profile.roleIcon ?? ''}
									role-name=${profile.roleName ?? ''}
									clan-icon=${profile.clanIcon ?? ''}
									clan-tag=${profile.clanTag ?? ''}
								></discord-author-info>`,
							() => null
						)}<span class="discord-message-markup">
							<discord-white-space><slot @slotchange=${() => this.requestUpdate()}></slot></discord-white-space>
						</span>
						${when(
							this.edited && !this.noText,
							() => html`<span class="discord-message-edited">(edited)</span>`,
							() => null
						)}
					</div>
					<div class="discord-message-compact-indent">
						<slot name="attachments"></slot>
						<slot name="embeds"></slot>
						<slot name="components"></slot>
						${when(
							this.edited && this.noText,
							() => html`<span class="discord-message-edited discord-message-edited-end">(edited)</span>`,
							() => null
						)}
						<slot name="reactions"></slot>
						<slot name="thread"></slot>
						${when(
							this.ephemeral,
							() => html`
								<div class="discord-message-ephemeral">
									${Ephemeral()} Only you can see this •
									<span
										role="button"
										class="discord-message-ephemeral-link"
										@click=${this.dismissMessageClicked}
										@keydown=${this.handleSpaceToDismissMessage}
										>Dismiss message</span
									>
								</div>
							`,
							() => null
						)}
					</div>
				</div>
			</div>
		`;
	}

	/**
	 * Whether the message has text of its own, rather than only embeds, attachments or components.
	 */
	private hasText(): boolean {
		return [...this.childNodes].some((node) =>
			node.nodeType === Node.TEXT_NODE ? Boolean(node.textContent?.trim()) : node instanceof Element && !node.hasAttribute('slot')
		);
	}

	private resolveAvatar(avatar: string | undefined): string {
		return avatar === undefined ? avatars.default : (avatars[avatar] ?? avatar ?? avatars.default);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'discord-message': DiscordMessage;
	}
}
