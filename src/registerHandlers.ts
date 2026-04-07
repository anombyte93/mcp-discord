/**
 * Handler Registration - Registers all tool handlers with the registry
 * [Q1] Improvement: Replaces switch statement with handler registry pattern
 */

import { registerHandlers } from './handlerRegistry.js';
import {
  loginHandler,
  sendMessageHandler,
  getForumChannelsHandler,
  createForumPostHandler,
  getForumPostHandler,
  replyToForumHandler,
  deleteForumPostHandler,
  createTextChannelHandler,
  deleteChannelHandler,
  editChannelHandler,
  readMessagesHandler,
  getServerInfoHandler,
  addReactionHandler,
  addMultipleReactionsHandler,
  removeReactionHandler,
  deleteMessageHandler,
  createWebhookHandler,
  sendWebhookMessageHandler,
  editWebhookHandler,
  deleteWebhookHandler,
  listGuildWebhooksHandler,
  listChannelWebhooksHandler,
  getWebhookHandler,
  createCategoryHandler,
  editCategoryHandler,
  deleteCategoryHandler,
  listServersHandler,
  searchMessagesHandler,
  deployCommandsHandler,
  kickMemberHandler,
  banUserHandler,
  unbanUserHandler,
  timeoutMemberHandler,
  removeTimeoutHandler,
  listBansHandler,
  warnUserHandler,
  getAuditLogsHandler,
  getModerationLogsHandler,
  createVoiceChannelHandler,
  editVoiceChannelHandler,
  moveMemberHandler,
  setMemberVoiceStateHandler,
  getVoiceStateHandler,
  disconnectAllHandler,
  listRolesHandler,
  getRoleHandler,
  createRoleHandler,
  editRoleHandler,
  deleteRoleHandler,
  assignRoleHandler,
  removeRoleHandler,
  getMemberRolesHandler,
  getRoleMembersHandler,
  bulkAssignRoleHandler,
  scheduleMessageHandler,
  scheduleAnnouncementHandler,
  cancelScheduledHandler,
  listScheduledHandler
} from './tools/tools.js';
import { getHealthStatusHandler } from './tools/health.js';
import { editMessageHandler } from './tools/message.js';
import {
  sendButtonsHandler,
  sendSelectMenuHandler,
  awaitInteractionHandler,
  updateMessageHandler
} from './tools/components.js';
import {
  oauthUrlHandler,
  oauthCallbackHandler,
  getUserHandler
} from './tools/oauth.js';

/**
 * Register all Discord MCP tool handlers
 */
export function initializeHandlers(): void {
  registerHandlers({
    // Category management
    'discord_create_category': createCategoryHandler,
    'discord_edit_category': editCategoryHandler,
    'discord_delete_category': deleteCategoryHandler,

    // Authentication
    'discord_login': loginHandler,

    // Messaging
    'discord_send': sendMessageHandler,
    'discord_edit_message': editMessageHandler,
    'discord_delete_message': deleteMessageHandler,

    // Forum operations
    'discord_get_forum_channels': getForumChannelsHandler,
    'discord_create_forum_post': createForumPostHandler,
    'discord_get_forum_post': getForumPostHandler,
    'discord_reply_to_forum': replyToForumHandler,
    'discord_delete_forum_post': deleteForumPostHandler,

    // Channel management
    'discord_create_text_channel': createTextChannelHandler,
    'discord_delete_channel': deleteChannelHandler,
    'discord_edit_channel': editChannelHandler,
    'discord_read_messages': readMessagesHandler,

    // Server info
    'discord_get_server_info': getServerInfoHandler,
    'discord_list_servers': listServersHandler,
    'discord_search_messages': searchMessagesHandler,
    'discord_deploy_commands': deployCommandsHandler,

    // Reactions
    'discord_add_reaction': addReactionHandler,
    'discord_add_multiple_reactions': addMultipleReactionsHandler,
    'discord_remove_reaction': removeReactionHandler,

    // Webhooks
    'discord_create_webhook': createWebhookHandler,
    'discord_send_webhook_message': sendWebhookMessageHandler,
    'discord_edit_webhook': editWebhookHandler,
    'discord_delete_webhook': deleteWebhookHandler,
    'discord_list_guild_webhooks': listGuildWebhooksHandler,
    'discord_list_channel_webhooks': listChannelWebhooksHandler,
    'discord_get_webhook': getWebhookHandler,

    // Moderation
    'discord_kick_member': kickMemberHandler,
    'discord_ban_user': banUserHandler,
    'discord_unban_user': unbanUserHandler,
    'discord_timeout_member': timeoutMemberHandler,
    'discord_remove_timeout': removeTimeoutHandler,
    'discord_list_bans': listBansHandler,
    'discord_warn_user': warnUserHandler,

    // Audit logs
    'discord_get_audit_logs': getAuditLogsHandler,
    'discord_get_moderation_logs': getModerationLogsHandler,

    // Voice channels
    'discord_create_voice_channel': createVoiceChannelHandler,
    'discord_edit_voice_channel': editVoiceChannelHandler,
    'discord_move_member': moveMemberHandler,
    'discord_set_voice_state': setMemberVoiceStateHandler,
    'discord_get_voice_state': getVoiceStateHandler,
    'discord_disconnect_all': disconnectAllHandler,

    // Roles
    'discord_list_roles': listRolesHandler,
    'discord_get_role': getRoleHandler,
    'discord_create_role': createRoleHandler,
    'discord_edit_role': editRoleHandler,
    'discord_delete_role': deleteRoleHandler,
    'discord_assign_role': assignRoleHandler,
    'discord_remove_role': removeRoleHandler,
    'discord_get_member_roles': getMemberRolesHandler,
    'discord_get_role_members': getRoleMembersHandler,
    'discord_bulk_assign_role': bulkAssignRoleHandler,

    // Scheduled messages
    'discord_schedule_message': scheduleMessageHandler,
    'discord_schedule_announcement': scheduleAnnouncementHandler,
    'discord_cancel_scheduled': cancelScheduledHandler,
    'discord_list_scheduled': listScheduledHandler,

    // Message Components (buttons, select menus, interactions)
    'discord_send_buttons': sendButtonsHandler,
    'discord_send_select_menu': sendSelectMenuHandler,
    'discord_await_interaction': awaitInteractionHandler,
    'discord_update_message': updateMessageHandler,

    // OAuth2 Authentication
    'discord_oauth_url': oauthUrlHandler,
    'discord_oauth_callback': oauthCallbackHandler,
    'discord_get_user': getUserHandler,

    // Analytics & Metrics (Task 9) - TODO: Re-enable when analytics handlers are complete
    // 'discord_initialize_analytics': initializeAnalyticsHandler,
    // 'discord_analyze_server_metrics': analyzeServerMetricsHandler,
    // 'discord_analyze_channel_metrics': analyzeChannelMetricsHandler,
    // 'discord_post_analytics_report': postAnalyticsReportHandler,
    // 'discord_cleanup_analytics_data': cleanupAnalyticsDataHandler,

    // Health/Status
    'discord_get_health_status': getHealthStatusHandler
  });
}
