export interface ChannelConfig {
  type: string;
  /** Explicit routing mode set at channel creation.
   *  'service' — single service, no codes or commands needed
   *  'groups'  — multiple services, uses magic codes / slash commands
   *  'ai'      — AI-based natural language routing to services */
  mode?: 'service' | 'groups' | 'ai';
  /** What to do when a message arrives but no service is matched (groups mode only).
   *  'list'   — reply with a list of available services
   *  'ignore' — silently drop the message (default) */
  unmatched?: 'list' | 'ignore';
  /** Optional allow list of sender identifiers (phone numbers, emails, user IDs).
   *  If set and non-empty, only senders matching an entry are allowed.
   *  Numbers are normalized (non-digit chars stripped) before comparison. */
  allow_list?: string[];
  /** AI routing configuration (used when mode is 'ai', and for AI-assisted
   *  onboarding keyword extraction in groups mode). */
  ai_routing?: {
    provider: 'openai' | 'anthropic' | 'google';
    model?: string;
    /** What to do when AI can't match a service — default 'reply' */
    no_match?: 'ignore' | 'reply';
  };
  /** Customizes the Telegram /start reply (groups mode).
   *  If `webhook` is set, ChannelKit POSTs the message context to it and replies
   *  with the returned text; else `message` is sent; else the default service menu. */
  start?: {
    message?: string;
    webhook?: string;
    auth?: ServiceAuthConfig;
  };
  /** Behavior when onboarding connects a user to a service (groups mode).
   *  welcome: send the "Welcome to X" reply (default true).
   *  forward: also forward the connecting message to the service (default true). */
  connect?: {
    welcome?: boolean;
    forward?: boolean;
  };
  [key: string]: unknown;
}

export interface WhatsAppChannelConfig extends ChannelConfig {
  type: 'whatsapp';
  number?: string;
  mark_read?: boolean;       // send read receipts for incoming messages (default true)
}

export interface TelegramChannelConfig extends ChannelConfig {
  type: 'telegram';
  bot_token: string;
}

export interface GmailChannelConfig extends ChannelConfig {
  type: 'email';
  provider: 'gmail';
  client_id: string;
  client_secret: string;
  poll_interval?: number;    // seconds, default 30
  labels?: string[];         // Gmail labels to watch, default ['INBOX']
}

export interface ResendChannelConfig extends ChannelConfig {
  type: 'email';
  provider: 'resend';
  api_key: string;
  from_email: string;        // verified sender, e.g. support@yourdomain.com
  webhook_secret?: string;   // for verifying inbound webhooks
  webhook_id?: string;       // Resend webhook ID (auto-registered)
  poll_interval?: number;    // seconds — if set, poll instead of webhook
}

export type EmailChannelConfig = GmailChannelConfig | ResendChannelConfig;

export interface TwilioSMSChannelConfig extends ChannelConfig {
  type: 'sms';
  provider: 'twilio';
  account_sid: string;
  auth_token: string;
  number: string;             // Twilio phone number (e.g. +12025551234)
  poll_interval?: number;     // seconds — if set, poll for inbound SMS (no public URL needed)
}

export interface TwilioVoiceChannelConfig extends ChannelConfig {
  type: 'voice';
  provider: 'twilio';
  account_sid: string;
  auth_token: string;
  number: string;             // Twilio phone number
}

export interface EndpointChannelConfig extends ChannelConfig {
  type: 'endpoint';
  method?: string;              // HTTP method: 'POST' | 'GET' | 'PUT' | 'PATCH' (default: 'POST')
  secret?: string;              // Optional secret validated against X-Channel-Secret header
  response_mode?: 'sync' | 'async';  // default: 'sync'
  response_timeout?: number;    // seconds, sync mode only (default: 30)
}

export interface STTServiceConfig {
  provider: 'google' | 'whisper' | 'deepgram';
  language?: string;                // e.g. 'he-IL', 'en-US' — primary language
  alternative_languages?: string[]; // Google: auto-detect from these + primary
  forward_audio?: boolean;          // send original audio to webhook along with transcription (default: false)
}

export interface TTSServiceConfig {
  provider: 'google' | 'elevenlabs' | 'openai';
  voice?: string;           // voice ID or name
  language?: string;        // e.g. 'he-IL' (for Google TTS)
}

export interface VoiceServiceConfig {
  greeting?: string;        // what to say when answering (e.g. "Hi, how can I help?")
  hold_message?: string;    // what to say while waiting for webhook response
  hold_music?: string;      // URL to hold music (instead of hold_message)
  max_record_seconds?: number; // max recording length, default 30
  language?: string;        // TwiML <Say> language (e.g. 'he-IL')
  voice_name?: string;      // TwiML <Say> voice (e.g. 'Polly.Joanna')
  conversational?: boolean; // true = loop (record→respond→record), false = single exchange + hangup
}

export interface FormatServiceConfig {
  provider: 'openai' | 'anthropic' | 'google';
  model?: string;             // optional, uses sensible defaults per provider
  prompt: string;             // instructions for how to format/transform the text
}

export interface TranslateServiceConfig {
  /** ISO 639-1 target language code (e.g. 'en', 'he', 'el'). */
  target_language: string;
  /** Optional explicit LLM provider. Defaults to whichever key is available (openai > anthropic > google). */
  provider?: 'openai' | 'anthropic' | 'google';
  /** Optional model override (e.g. 'gpt-4o-mini'). */
  model?: string;
}

export interface ServiceAuthConfig {
  type: 'bearer' | 'header';
  token?: string;            // for bearer: the token value
  header_name?: string;      // for header: custom header name (e.g. X-API-Key)
  header_value?: string;     // for header: custom header value
}

export interface ServiceConfig {
  channel: string;          // references a key in channels
  webhook: string;          // endpoint URL
  description?: string;     // what this service does (used by AI routing)
  method?: 'POST' | 'GET' | 'PUT' | 'PATCH';  // HTTP method for webhook (default: POST)
  auth?: ServiceAuthConfig; // authorization for webhook requests
  code?: string;            // magic code for onboarding (groups mode, WhatsApp)
  command?: string;         // slash command for Telegram multi-service (e.g. 'support')
  stt?: STTServiceConfig;   // speech-to-text config
  tts?: TTSServiceConfig;   // text-to-speech config
  voice?: VoiceServiceConfig; // voice call settings
  format?: FormatServiceConfig; // AI data formatting config
  translate?: TranslateServiceConfig; // LLM translation to a target language

  /** Optional allow list of sender identifiers (phone numbers, emails, user IDs).
   *  If set and non-empty, only senders matching an entry are allowed.
   *  Numbers are normalized (non-digit chars stripped) before comparison. */
  allow_list?: string[];
}

// Legacy support
export interface RouteConfig {
  channel: string;
  match: string;
  webhook: string;
}

export interface OnboardingCodeConfig {
  code: string;
  name: string;
  webhook: string;
  channels?: string[];
  description?: string;   // used for AI-assisted keyword extraction
}

export interface OnboardingConfig {
  codes?: OnboardingCodeConfig[];
}

export interface DashboardConfig {
  enabled?: boolean;
}

export interface TunnelConfig {
  provider?: 'cloudflared';
  public_url?: string;
  token?: string;              // Cloudflare Tunnel token for stable URLs
  expose_dashboard?: boolean;  // allow dashboard access via tunnel (default: false)
  auto_start?: boolean;        // remember tunnel state across restarts
}

export interface SettingsConfig {
  twilio_account_sid?: string;
  twilio_auth_token?: string;
  google_api_key?: string;
  elevenlabs_api_key?: string;
  openai_api_key?: string;
  deepgram_api_key?: string;
  anthropic_api_key?: string;
  allow_local_webhooks?: boolean;
}

export interface McpConfig {
  enabled?: boolean;
  port?: number;       // HTTP transport port (standalone mode only)
  stdio?: boolean;     // Enable stdio transport
  expose?: boolean;    // allow MCP access via tunnel (default: false)
  secret?: string;     // Bearer token required for MCP access
}

export interface AutoUpdateConfig {
  enabled?: boolean;   // default: false
  interval?: number;   // check interval in minutes, default: 30
}

export interface DataStoreConfig {
  type: 'local' | 'remote';
  endpoint?: string;       // URL for remote storage
  auth_header?: string;    // Optional auth header value (sent as Authorization header)
  sync_interval?: number;  // How often to push changes (seconds, default: 30)
}

export interface AuthConfig {
  enabled: boolean;
  channel: string;              // which WhatsApp channel handles auth
  channel_number?: string;      // WhatsApp number override (if not in channel config)
  callback_url: string;         // POST when verified
  callback_auth?: ServiceAuthConfig;
  session_ttl?: number;         // seconds, default 300
  code_length?: number;         // numeric code digits for flow A, default 6
  qr_code_length?: number;      // alphanumeric code length for flow B, default 8
  messages?: {
    verify_request?: string;    // message sent to user for flow A
    qr_link_prefix?: string;    // human-readable line prepended to LOGIN-XXX in wa.me link
    verify_success?: string;    // reply sent after successful verification
    verify_error?: string;      // reply sent on wrong code (recognized auth attempt)
  };
}

export interface AppConfig {
  channels: Record<string, ChannelConfig>;
  services?: Record<string, ServiceConfig>;
  // Legacy — still supported, converted to services internally
  routes?: RouteConfig[];
  onboarding?: OnboardingConfig;
  apiPort?: number;
  dashboard?: DashboardConfig;
  tunnel?: TunnelConfig;
  settings?: SettingsConfig;
  api_secret?: string;         // Bearer token required for /api/send/ endpoint
  provision_secret?: string;   // Scoped Bearer token for POST /api/provision/services (create-only)
  mcp?: McpConfig;             // MCP server configuration
  auto_update?: AutoUpdateConfig; // Auto-update from GitHub
  data_store?: DataStoreConfig;  // Remote data storage configuration
  auth?: AuthConfig;            // WhatsApp auth module configuration
}
