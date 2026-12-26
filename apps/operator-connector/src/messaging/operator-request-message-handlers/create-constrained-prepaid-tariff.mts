import { OperatorConnectionRoundTripData } from '@computerclubsystem/types/messages/operators/declarations/operator-connection-roundtrip-data.mjs';
import { OperatorRequestMessageHandler, OperatorRequestMessageHandlerResult, ProcessOperatorRequestMessageContext } from '../declarations.mjs';
import { MessageHandlerBase } from '../message-handler-base.mjs';
import { createOperatorCreateConstrainedPrepaidTariffReplyMessage, OperatorCreateConstrainedPrepaidTariffRequestMessage } from '@computerclubsystem/types/messages/operators/operator-create-constrained-prepaid-tariff.messages.mjs';
import { BusCreateConstrainedPrepaidTariffReplyMessageBody, createBusCreateConstrainedPrepaidTariffRequestMessage } from '@computerclubsystem/types/messages/bus/bus-create-constrained-prepaid-tariff.messages.mjs';

export class CreateConstrainedPrepaidTariffRequestMessageHandler extends MessageHandlerBase implements OperatorRequestMessageHandler {
    async handle(context: ProcessOperatorRequestMessageContext): Promise<OperatorRequestMessageHandlerResult | void> {
        const message = context.message as OperatorCreateConstrainedPrepaidTariffRequestMessage;
        const busRequestMsg = createBusCreateConstrainedPrepaidTariffRequestMessage();
        busRequestMsg.body.tariff = message.body.tariff;
        busRequestMsg.body.userId = context.clientData.userId!;
        busRequestMsg.header.roundTripData = {
            connectionId: context.clientData.connectionId,
            connectionInstanceId: context.clientData.connectionInstanceId,
        } as OperatorConnectionRoundTripData;
        this.publishToOperatorsChannelAndWaitForReply<BusCreateConstrainedPrepaidTariffReplyMessageBody>(context, busRequestMsg)
            .subscribe(busReplyMessage => {
                const operatorReplyMsg = createOperatorCreateConstrainedPrepaidTariffReplyMessage();
                operatorReplyMsg.body.tariff = busReplyMessage.body.tariff;
                context.errorReplyHelper.setBusMessageFailure(busReplyMessage, message, operatorReplyMsg);
                this.sendReplyMessageToOperator(context, operatorReplyMsg, message);
            });
    }
}