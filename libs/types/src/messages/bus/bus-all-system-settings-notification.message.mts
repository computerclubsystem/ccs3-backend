import { Message } from '../declarations/message.mjs';
import { MessageType } from '../declarations/message-type.mjs';
import { SystemSetting } from '../../entities/system-setting.mjs';
import { ConstrainedPrepaidTariff } from '../shared-declarations/non-admin-customer-card-creation-constraints.mjs';

export interface ParsedSystemSettings {
    constrainedPrepaidTariff: ConstrainedPrepaidTariff | null;
}

export interface BusAllSystemSettingsNotificationMessageBody {
    systemSettings: SystemSetting[];
    parsedSettings: ParsedSystemSettings;
}

export type BusAllSystemSettingsNotificationMessage = Message<BusAllSystemSettingsNotificationMessageBody>;

export function createBusAllSystemSettingsNotificationMessage(): BusAllSystemSettingsNotificationMessage {
    const msg: BusAllSystemSettingsNotificationMessage = {
        header: { type: MessageType.busAllSystemSettingsNotification },
        body: {} as BusAllSystemSettingsNotificationMessageBody,
    };
    return msg;
}