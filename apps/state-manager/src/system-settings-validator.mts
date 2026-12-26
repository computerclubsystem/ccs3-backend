import { URL } from 'node:url';

import { ValueOf } from '@computerclubsystem/types/declarations.mjs';
import { SystemSettingNameWithValue } from '@computerclubsystem/types/entities/system-setting-name-with-value.mjs';
import { SystemSettingsName } from '@computerclubsystem/types/entities/system-setting-name.mjs';

export class SystemSettingsValidator {
    validateNameWithValues(systemSettingsNameWithValues: SystemSettingNameWithValue[]): ValidateNameWithValuesResult {
        const result: ValidateNameWithValuesResult = {
            failed: false,
        };
        for (const item of systemSettingsNameWithValues) {
            const settingName: SystemSettingsName = item.name as SystemSettingsName;
            switch (settingName) {
                case SystemSettingsName.device_status_refresh_interval: {
                    const val = item.value ? +item.value : 0;
                    const isValid = val > 0 && val <= 30;
                    if (!isValid) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are >= 1 and <= 30';
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.free_seconds_at_start: {
                    const val = item.value ? +item.value : -1;
                    const isValid = val >= 0;
                    if (!isValid) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are >= 0';
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.timezone: {
                    // We will consider timezones always valid
                    // we could even have empty timezone which means to use the timezone configured on the server
                    break;
                }
                case SystemSettingsName.token_duration: {
                    const val = item.value ? +item.value : 0;
                    const isValid = val >= 60;
                    if (!isValid) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are >= 60';
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.seconds_before_restarting_stopped_computers: {
                    const val = item.value ? +item.value : -1;
                    const isValid = val >= 0;
                    if (!isValid) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are >= 0';
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.seconds_before_notifying_customers_for_session_end: {
                    // This setting can have two parts - number and path to a file separated with comma
                    if (!item.value || this.isNullOrWhiteSpace(item.value)) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are >= 0';
                        return result;
                    }
                    const parts = item.value.split(',', 2).map(x => x.trim());
                    const seconds = +parts[0];
                    const isSecondsValueValid = seconds >= 0;
                    if (!isSecondsValueValid) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are >= 0';
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.feature_qrcode_sign_in_enabled: {
                    // This is always valid ("yes" or anything else)
                    break;
                }
                case SystemSettingsName.feature_qrcode_sign_in_server_public_url: {
                    // This must be URL
                    const value = item.value || '';
                    const canParseURL = URL.canParse(value || '');
                    if (!canParseURL) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.invalidUrl;
                        result.errorMessage = `Specified value '${value}' is not valid URL`;
                        return result;
                    }
                    const url = URL.parse(value);
                    if (url?.protocol.toLowerCase() !== 'https:') {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.invalidUrl;
                        result.errorMessage = `URL must start with https://`;
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.feature_qrcode_sign_in_token_duration: {
                    const val = item.value ? +item.value : 0;
                    const isValid = val > 0;
                    if (!isValid) {
                        result.failed = true;
                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                        result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are > 0';
                        return result;
                    }
                    break;
                }
                case SystemSettingsName.feature_second_price: {
                    const isEmpty = this.isNullOrWhiteSpace(item.value);
                    if (!isEmpty) {
                        // This setting can have two parts - currency text and rate as number
                        const parts = item!.value!.split(',', 2).map(x => x.trim());
                        const secondPriceRate = +parts[1];
                        const isSecondPriceRateValid = secondPriceRate > 0;
                        if (!isSecondPriceRateValid) {
                            result.failed = true;
                            result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                            result.errorMessage = this.getOutOfRangeErrorMessage(item) + '. Valid values are > 0';
                            return result;
                        }
                    }
                    break;
                }
                case SystemSettingsName.constrained_prepaid_tariff: {
                    const isEmpty = this.isNullOrWhiteSpace(item.value);
                    if (!isEmpty) {
                        const parts = item!.value!.split(',').map(x => x.trim());
                        // Parts must be either 3 or 4 (group ids are optional)
                        if (parts.length < 3 || parts.length > 4) {
                            result.failed = true;
                            result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                            result.errorMessage = 'Valid values must contain 3 or 4 parts separated with comma';
                            return result;
                        }
                        const durationText = parts[0];
                        if (!this.isDuration(durationText)) {
                            result.failed = true;
                            result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                            result.errorMessage = `The value '${durationText}' is not a valid duration. Example of valid value: 10:00`;
                            return result;
                        }
                        const amountText = parts[1];
                        if (!this.isAmount(amountText)) {
                            result.failed = true;
                            result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                            result.errorMessage = `The value '${amountText}' is not a valid amount. Example of valid values: 20.00 , 20 , 10.50`;
                            return result;
                        }
                        const passwordText = parts[2];
                        if (this.isNullOrWhiteSpace(passwordText)) {
                            result.failed = true;
                            result.errorCode = ValidateNameWithValuesErrorCode.emptyValue;
                            result.errorMessage = `The password is empty. It must contain a value`;
                            return result;
                        }
                        const groupIdsText = parts[3];
                        if (!this.isNullOrWhiteSpace(groupIdsText)) {
                            const groupIdsParts = groupIdsText.split(';').map(x => x.trim());
                            if (groupIdsParts.length > 0) {
                                for (const groupIdText of groupIdsParts) {
                                    if (this.isNullOrWhiteSpace(groupIdText)) {
                                        result.failed = true;
                                        result.errorCode = ValidateNameWithValuesErrorCode.emptyValue;
                                        result.errorMessage = `The group id is empty. It must contain number greater than 0`;
                                        return result;
                                    }
                                    if (!this.isPositiveInteger(groupIdText)) {
                                        result.failed = true;
                                        result.errorCode = ValidateNameWithValuesErrorCode.outOfRange;
                                        result.errorMessage = `The group id '${groupIdText}' is invalid. It must be number greater than 0`;
                                        return result;
                                    }
                                }
                            }
                        }
                    }
                    break;
                }
                default:
                    result.failed = true;
                    result.errorCode = ValidateNameWithValuesErrorCode.unknownSettingName;
                    result.errorMessage = `Setting name '${item.name}' is unknown`;
                    return result;
            }
        }
        return result;
    }

    private isNullOrWhiteSpace(value: string | null | undefined): boolean {
        if (!value) {
            return true;
        }
        if (value.trim().length === 0) {
            return true;
        }
        return false;
    }

    private getOutOfRangeErrorMessage(systemSettingNameWithValue: SystemSettingNameWithValue): string {
        return `The value '${systemSettingNameWithValue.value}' is out of range for the setting '${systemSettingNameWithValue.name}'`;
    }

    private isDuration(value: string): boolean {
        return /^\d+:(?:[0-5]\d)$/.test(value);
    }

    private isAmount(value: string): boolean {
        return /^\d+(?:\.\d{2})?$/.test(value);
    }

    private isPositiveInteger(value: string): boolean {
        return /^\d+$/.test(value) && Number(value) >= 1;
    }
}

export const ValidateNameWithValuesErrorCode = {
    outOfRange: 'out-of-range',
    unknownSettingName: 'unknown-setting-name',
    invalidUrl: 'invalid-url',
    emptyValue: 'empty-value',
} as const;
export type ValidateNameWithValuesErrorCode = ValueOf<typeof ValidateNameWithValuesErrorCode>;

export interface ValidateNameWithValuesResult {
    failed: boolean;
    failedName?: string;
    errorMessage?: string;
    errorCode?: ValidateNameWithValuesErrorCode;
}
