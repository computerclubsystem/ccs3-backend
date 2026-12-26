import { ValueOf } from '@computerclubsystem/types/declarations.mjs';

export const SystemSettingsName = {
    device_status_refresh_interval: 'device_status_refresh_interval',
    token_duration: 'token_duration',
    timezone: 'timezone',
    free_seconds_at_start: 'free_seconds_at_start',
    seconds_before_restarting_stopped_computers: 'seconds_before_restarting_stopped_computers',
    seconds_before_notifying_customers_for_session_end: 'seconds_before_notifying_customers_for_session_end',
    feature_qrcode_sign_in_enabled: 'feature_qrcode_sign_in_enabled',
    feature_qrcode_sign_in_server_public_url: 'feature_qrcode_sign_in_server_public_url',
    feature_qrcode_sign_in_token_duration: 'feature_qrcode_sign_in_token_duration',
    feature_second_price: 'feature_second_price',
    constrained_prepaid_tariff: 'constrained_prepaid_tariff',
} as const;
export type SystemSettingsName = ValueOf<typeof SystemSettingsName>;
