import { ValueOf } from '../../../declarations.mjs';

export const DeviceToServerNotificationMessageType = {
    ping: 'ping-request',
} as const;
export type DeviceToServerNotificationMessageType = ValueOf<typeof DeviceToServerNotificationMessageType>;