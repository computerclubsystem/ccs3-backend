import { OperatorReplyMessage, OperatorRequestMessage } from './declarations/operator.message.mjs';
import { OperatorReplyMessageType } from './declarations/operator-message-type.mjs';

export type OperatorGetConstrainedPrepaidTariffSettingsRequestMessageBody = object;

export type OperatorGetConstrainedPrepaidTariffSettingsRequestMessage = OperatorRequestMessage<OperatorGetConstrainedPrepaidTariffSettingsRequestMessageBody>;

export interface OperatorConstrainedPrepaidTariffSettings {
    duration: number;
    price: number;
    groupIds: number[];
    password: string;
}

export interface OperatorGetConstrainedPrepaidTariffSettingsReplyMessageBody {
    constrainedPrepaidTariffSettings: OperatorConstrainedPrepaidTariffSettings | null;
}

export type OperatorGetConstrainedPrepaidTariffSettingsReplyMessage = OperatorReplyMessage<OperatorGetConstrainedPrepaidTariffSettingsReplyMessageBody>;

export function createOperatorGetConstrainedPrepaidTariffSettingsReplyMessage(): OperatorGetConstrainedPrepaidTariffSettingsReplyMessage {
    const msg: OperatorGetConstrainedPrepaidTariffSettingsReplyMessage = {
        header: { type: OperatorReplyMessageType.getConstrainedPrepaidTariffSettingsReply },
        body: {} as OperatorGetConstrainedPrepaidTariffSettingsReplyMessageBody,
    };
    return msg;
};

