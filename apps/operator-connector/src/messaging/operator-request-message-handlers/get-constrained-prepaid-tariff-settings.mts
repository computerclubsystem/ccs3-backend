

import { createOperatorGetConstrainedPrepaidTariffSettingsReplyMessage, OperatorGetConstrainedPrepaidTariffSettingsRequestMessage } from '@computerclubsystem/types/messages/operators/operator-get-constrained-prepaid-tariff-settings.messages.mjs';
import { OperatorRequestMessageHandler, OperatorRequestMessageHandlerResult, ProcessOperatorRequestMessageContext } from '../declarations.mjs';
import { MessageHandlerBase } from '../message-handler-base.mjs';

export class GetConstrainedPrepaidTariffSettingsRequestMessageHandler extends MessageHandlerBase implements OperatorRequestMessageHandler {
    async handle(context: ProcessOperatorRequestMessageContext): Promise<OperatorRequestMessageHandlerResult | void> {
        const message = context.message as OperatorGetConstrainedPrepaidTariffSettingsRequestMessage;
        const constrainedPrepaidTariff = context.operatorConnectorState.parsedSystemSettings.constrainedPrepaidTariff;
        const operatorReplyMsg = createOperatorGetConstrainedPrepaidTariffSettingsReplyMessage();
        if (!constrainedPrepaidTariff) {
            operatorReplyMsg.body.constrainedPrepaidTariffSettings = null;
        } else {
            operatorReplyMsg.body.constrainedPrepaidTariffSettings = {
                duration: constrainedPrepaidTariff.duration,
                price: constrainedPrepaidTariff.price,
                groupIds: constrainedPrepaidTariff.groupIds,
                password: constrainedPrepaidTariff.password,
            };
        }
        this.sendReplyMessageToOperator(context, operatorReplyMsg, message);
    }
}