import { Tariff } from '../../entities/tariff.mjs';
import { MessageType } from '../declarations/message-type.mjs';
import { Message } from '../declarations/message.mjs';
import { RequestedConstrainedPrepaidTariff } from '../shared-declarations/requested-constrained-prepaid-tariff.mjs';

export interface BusCreateConstrainedPrepaidTariffRequestMessageBody {
    tariff: RequestedConstrainedPrepaidTariff;
    userId: number;
}

export type BusCreateConstrainedPrepaidTariffRequestMessage = Message<BusCreateConstrainedPrepaidTariffRequestMessageBody>;

export function createBusCreateConstrainedPrepaidTariffRequestMessage(): BusCreateConstrainedPrepaidTariffRequestMessage {
    const msg: BusCreateConstrainedPrepaidTariffRequestMessage = {
        header: { type: MessageType.busCreateConstrainedPrepaidTariffRequest },
        body: {} as BusCreateConstrainedPrepaidTariffRequestMessageBody,
    };
    return msg;
};


export interface BusCreateConstrainedPrepaidTariffReplyMessageBody {
    tariff?: Tariff;
}

export type BusCreateConstrainedPrepaidTariffReplyMessage = Message<BusCreateConstrainedPrepaidTariffReplyMessageBody>;

export function createBusCreateConstrainedPrepaidTariffReplyMessage(): BusCreateConstrainedPrepaidTariffReplyMessage {
    const msg: BusCreateConstrainedPrepaidTariffReplyMessage = {
        header: { type: MessageType.busCreateConstrainedPrepaidTariffReply },
        body: {} as BusCreateConstrainedPrepaidTariffReplyMessageBody,
    };
    return msg;
};
