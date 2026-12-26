import { OperatorReplyMessage, OperatorRequestMessage } from './declarations/operator.message.mjs';
import { OperatorReplyMessageType } from './declarations/operator-message-type.mjs';
import { Tariff } from '../../entities/tariff.mjs';
import { RequestedConstrainedPrepaidTariff } from '../shared-declarations/requested-constrained-prepaid-tariff.mjs';

export interface OperatorCreateConstrainedPrepaidTariffRequestMessageBody {
    tariff: RequestedConstrainedPrepaidTariff;
}

export type OperatorCreateConstrainedPrepaidTariffRequestMessage = OperatorRequestMessage<OperatorCreateConstrainedPrepaidTariffRequestMessageBody>;


export interface OperatorCreateConstrainedPrepaidTariffReplyMessageBody {
    tariff?: Tariff;
}

export type OperatorCreateConstrainedPrepaidTariffReplyMessage = OperatorReplyMessage<OperatorCreateConstrainedPrepaidTariffReplyMessageBody>;

export function createOperatorCreateConstrainedPrepaidTariffReplyMessage(): OperatorCreateConstrainedPrepaidTariffReplyMessage {
    const msg: OperatorCreateConstrainedPrepaidTariffReplyMessage = {
        header: { type: OperatorReplyMessageType.createConstrainedPrepaidTariffReply },
        body: {} as OperatorCreateConstrainedPrepaidTariffReplyMessageBody,
    };
    return msg;
};

