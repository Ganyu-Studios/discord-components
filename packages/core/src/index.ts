/* eslint-disable vars-on-top */

// First, so it is installed before any component below registers and upgrades.
import './components/_private/serverRenderedRoot.js';

import type { ChannelSelectMenuOptionData } from './components/discord-channel-select-menu-option/DiscordChannelSelectMenuOption.js';
import type { RoleSelectMenuOptionData } from './components/discord-role-select-menu-option/DiscordRoleSelectMenuOption.js';
import type { UserSelectMenuOptionData } from './components/discord-user-select-menu-option/DiscordUserSelectMenuOption.js';
import type { DiscordMessageOptions } from './types.js';

export type { RoleSelectMenuOptionData } from './components/discord-role-select-menu-option/DiscordRoleSelectMenuOption.js';

export type { UserSelectMenuOptionData } from './components/discord-user-select-menu-option/DiscordUserSelectMenuOption.js';

export type { ChannelSelectMenuOptionData } from './components/discord-channel-select-menu-option/DiscordChannelSelectMenuOption.js';

/* EXPORTS START */

export { DiscordActionRow } from './components/discord-action-row/DiscordActionRow.js';
export { DiscordAttachments } from './components/discord-attachments/DiscordAttachments.js';
export { DiscordAudioAttachment } from './components/discord-audio-attachment/DiscordAudioAttachment.js';
export { DiscordAuthorInfo } from './components/discord-author-info/DiscordAuthorInfo.js';
export { DiscordBold } from './components/discord-bold/DiscordBold.js';
export { DiscordButton } from './components/discord-button/DiscordButton.js';
export { DiscordChannelSelectMenuOption } from './components/discord-channel-select-menu-option/DiscordChannelSelectMenuOption.js';
export { DiscordCode } from './components/discord-code/DiscordCode.js';
export { DiscordCodeBlock } from './components/discord-code-block/DiscordCodeBlock.js';
export { DiscordCollapsible } from './components/discord-collapsible/DiscordCollapsible.js';
export { DiscordCollapsibleItem } from './components/discord-collapsible-item/DiscordCollapsibleItem.js';
export { DiscordCommand } from './components/discord-command/DiscordCommand.js';
export { DiscordComponentsColumn } from './components/discord-components-column/DiscordComponentsColumn.js';
export { DiscordContainer } from './components/discord-container/DiscordContainer.js';
export { DiscordCustomEmoji } from './components/discord-custom-emoji/DiscordCustomEmoji.js';
export { DiscordEmbed } from './components/discord-embed/DiscordEmbed.js';
export { DiscordEmbedDescription } from './components/discord-embed-description/DiscordEmbedDescription.js';
export { DiscordEmbedField } from './components/discord-embed-field/DiscordEmbedField.js';
export { DiscordEmbedFields } from './components/discord-embed-fields/DiscordEmbedFields.js';
export { DiscordEmbedFooter } from './components/discord-embed-footer/DiscordEmbedFooter.js';
export { DiscordFileAttachment } from './components/discord-file-attachment/DiscordFileAttachment.js';
export { DiscordForwardedMessage } from './components/discord-forwarded-message/DiscordForwardedMessage.js';
export { DiscordHeader } from './components/discord-header/DiscordHeader.js';
export { DiscordImageAttachment } from './components/discord-image-attachment/DiscordImageAttachment.js';
export { DiscordInputText } from './components/discord-input-text/DiscordInputText.js';
export { DiscordInvite } from './components/discord-invite/DiscordInvite.js';
export { DiscordItalic } from './components/discord-italic/DiscordItalic.js';
export { DiscordLink } from './components/discord-link/DiscordLink.js';
export { DiscordListItem } from './components/discord-list-item/DiscordListItem.js';
export { DiscordMediaFullscreenPreviewer } from './components/discord-media-fullscreen-previewer/DiscordMediaFullscreenPreviewer.js';
export { DiscordMediaGallery } from './components/discord-media-gallery/DiscordMediaGallery.js';
export { DiscordMediaGalleryItem } from './components/discord-media-gallery-item/DiscordMediaGalleryItem.js';
export { DiscordMediaSpoileableCover } from './components/discord-media-spoileable-cover/DiscordMediaSpoileableCover.js';
export { DiscordMention } from './components/discord-mention/DiscordMention.js';
export { DiscordMentionableSelectMenu } from './components/discord-mentionable-select-menu/DiscordMentionableSelectMenu.js';
export { DiscordMessage } from './components/discord-message/DiscordMessage.js';
export { DiscordMessages } from './components/discord-messages/DiscordMessages.js';
export { DiscordModal } from './components/discord-modal/DiscordModal.js';
export { DiscordOrderedList } from './components/discord-ordered-list/DiscordOrderedList.js';
export { DiscordOverflowMenu } from './components/discord-overflow-menu/DiscordOverflowMenu.js';
export { DiscordPoll } from './components/discord-poll/DiscordPoll.js';
export { DiscordPollAnswer } from './components/discord-poll-answer/DiscordPollAnswer.js';
export { DiscordPre } from './components/discord-pre/DiscordPre.js';
export { DiscordQuote } from './components/discord-quote/DiscordQuote.js';
export { DiscordReaction } from './components/discord-reaction/DiscordReaction.js';
export { DiscordReactions } from './components/discord-reactions/DiscordReactions.js';
export { DiscordReply } from './components/discord-reply/DiscordReply.js';
export { DiscordRoleSelectMenuOption } from './components/discord-role-select-menu-option/DiscordRoleSelectMenuOption.js';
export { DiscordSection } from './components/discord-section/DiscordSection.js';
export { DiscordSectionComponents } from './components/discord-section-components/DiscordSectionComponents.js';
export { DiscordSelectMenuPortal } from './components/discord-select-menu-portal/DiscordSelectMenuPortal.js';
export { DiscordSeparator } from './components/discord-separator/DiscordSeparator.js';
export { DiscordSpoiler } from './components/discord-spoiler/DiscordSpoiler.js';
export { DiscordStringSelectMenu } from './components/discord-string-select-menu/DiscordStringSelectMenu.js';
export { DiscordStringSelectMenuOption } from './components/discord-string-select-menu-option/DiscordStringSelectMenuOption.js';
export { DiscordSubscript } from './components/discord-subscript/DiscordSubscript.js';
export { DiscordSystemMessage } from './components/discord-system-message/DiscordSystemMessage.js';
export { DiscordTenorVideo } from './components/discord-tenor-video/DiscordTenorVideo.js';
export { DiscordTextDisplay } from './components/discord-text-display/DiscordTextDisplay.js';
export { DiscordTextFileAttachmentPreviewer } from './components/discord-text-file-attachment-previewer/DiscordTextFileAttachmentPreviewer.js';
export { DiscordThread } from './components/discord-thread/DiscordThread.js';
export { DiscordThreadMessage } from './components/discord-thread-message/DiscordThreadMessage.js';
export { DiscordThumbnail } from './components/discord-thumbnail/DiscordThumbnail.js';
export { DiscordTime } from './components/discord-time/DiscordTime.js';
export { DiscordTranscriptHeader } from './components/discord-transcript-header/DiscordTranscriptHeader.js';
export { DiscordUnderlined } from './components/discord-underlined/DiscordUnderlined.js';
export { DiscordUnorderedList } from './components/discord-unordered-list/DiscordUnorderedList.js';
export { DiscordUserSelectMenuOption } from './components/discord-user-select-menu-option/DiscordUserSelectMenuOption.js';
export { DiscordVerifiedAuthorTag } from './components/discord-verified-author-tag/DiscordVerifiedAuthorTag.js';
export { DiscordVideoAttachment } from './components/discord-video-attachment/DiscordVideoAttachment.js';
export { DiscordVoiceMessage } from './components/discord-voice-message/DiscordVoiceMessage.js';

/* EXPORTS END */

export { getConfig, setConfig } from './config.js';

export type * from './types.js';

export { DiscordComponentsError } from './util.js';

declare global {
	var $discordMessage: DiscordMessageOptions | undefined;

	var $discordSelectMenu:
		| {
				channels?: ChannelSelectMenuOptionData[];

				roles?: RoleSelectMenuOptionData[];

				users?: UserSelectMenuOptionData[];
		  }
		| undefined;
}
