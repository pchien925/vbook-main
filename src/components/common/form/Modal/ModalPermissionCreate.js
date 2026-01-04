import { Alert, Button, Card, Col, Form, Modal, notification, Row } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';
import { BaseForm } from '../BaseForm';
import AutoCompleteField from '../AutoCompleteField';
import useFetch from '@hooks/useFetch';
import apiConfig from '@constants/apiConfig';
import { PermissionKind } from '@constants';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import SelectField from '../SelectField';
import { kindGroupAccountOptions } from '@constants/masterData';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';

const ModalPermissionCreate = (props) => {
    const { open, close, title, name, label, getList, isFree } = props;
    const [form] = Form.useForm();

    const queryParameters = new URLSearchParams(window.location.search);
    const translate = useTranslate();
    const accountGroupId = queryParameters.get('accountGroupId');
    const subjectId = queryParameters.get('subjectId');
    const kindValues = translate.formatKeys(kindGroupAccountOptions, ['label']);
    const [kind, setKind] = useState(null);

    const { execute: createAccountGroupPermission } = useFetch(apiConfig.accountGroupPermission.create);
    const { execute: createAccountBookPermission } = useFetch(apiConfig.accountBook.create);

    const handleSubmit = (values) => {
        if (accountGroupId) {
            createAccountGroupPermission({
                data: {
                    ...values,
                    accountGroupId,
                },
                onCompleted: (res) => {
                    notification.success({
                        message: 'Thêm thành công',
                        description: 'Thêm nhóm quyền tài khoản thành công',
                    });
                    getList();
                },
                onError: (err) => {
                    showErrorMessage(err.message);
                },
            });
        } else if (subjectId) {
            createAccountBookPermission({
                data: {
                    ...values,
                    subjectId,
                    permissionKind: kind || PermissionKind.GROUP,
                },
                onCompleted: (res) => {
                    notification.success({
                        message: 'Thêm thành công',
                        description: 'Thêm nhóm quyền tài khoản thành công',
                    });
                    getList();
                },
                onError: (err) => {
                    showErrorMessage(err.message);
                },
            });
        }
        close();
        form.resetFields();
    };

    const handleCancel = () => {
        close();
        form.resetFields();
        setKind(null);
    };

    const SelectAccount = useCallback(() => {
        return subjectId ? (
            <>
                {' '}
                {kind == PermissionKind.ITEM ? (
                    <AutoCompleteField
                        required
                        name={'accountId'}
                        label={translate.formatMessage(commonMessage.account)}
                        // options={accountList}
                        apiConfig={apiConfig.account.autocomplete}
                        mappingOptions={(item) => ({ value: item.id, label: item.fullName })}
                        initialSearchParams={{
                            ignoreBookId: subjectId,
                            ignoreAccountGroupId: accountGroupId,
                        }}
                        searchParams={(text) => ({
                            fullName: text,
                            ignoreBookId: subjectId,
                            ignoreAccountGroupId: accountGroupId,
                        })}
                    />
                ) : (
                    <AutoCompleteField
                        required
                        name={name}
                        label={label}
                        // options={accountGroupList}
                        apiConfig={apiConfig.accountGroup.autocomplete}
                        mappingOptions={(item) => ({ value: item.id, label: item.name })}
                        searchParams={(text) => ({ name: text })}
                    />
                )}
            </>
        ) : (
            accountGroupId && (
                <AutoCompleteField
                    required
                    name={name}
                    label={label}
                    apiConfig={apiConfig.account.autocomplete}
                    mappingOptions={(item) => ({ value: item.id, label: item.fullName })}
                    initialSearchParams={{
                        ignoreBookId: subjectId,
                        ignoreAccountGroupId: accountGroupId,
                    }}
                    searchParams={(text) => ({
                        fullName: text,
                        ignoreBookId: subjectId,
                        ignoreAccountGroupId: accountGroupId,
                    })}
                />
            )
        );
    }, [kind, open]);

    return (
        <Modal title={<span>{title}</span>} open={open} onCancel={handleCancel} footer={null}>
            <BaseForm
                form={form}
                onFinish={(values) => {
                    handleSubmit(values);
                }}
            >
                <div className="card-form" style={{ width: '60%' }}>
                    <Row gutter={10}>
                        {isFree == '1' && (
                            <Col span={24}>
                                <Alert
                                    message="Khóa học này là miễn phí, mọi người đều có thể xem vào Khóa học này"
                                    type="warning"
                                    // closable
                                    //   onClose={onClose}
                                    style={{ marginBottom: 10 }}
                                />
                            </Col>
                        )}
                        {subjectId && (
                            <Col span={24}>
                                <SelectField
                                    name="permissionKind"
                                    label="Loại"
                                    options={kindValues}
                                    onChange={(value) => setKind(value)}
                                    defaultValue={PermissionKind.GROUP}
                                />
                            </Col>
                        )}
                        <Col span={24}>
                            <SelectAccount />
                        </Col>
                    </Row>
                    <Row justify={'end'}>
                        <Button key="submit" htmlType="submit" type="primary" style={{ marginLeft: 5 }}>
                            {'Thêm'}
                        </Button>
                    </Row>
                </div>
            </BaseForm>
        </Modal>
    );
};

export default ModalPermissionCreate;
