import { BaseForm } from '@components/common/form/BaseForm';
import RichTextField from '@components/common/form/RichTextField';
import SelectField from '@components/common/form/SelectField';
import TextField from '@components/common/form/TextField';
import { statusUserOptions } from '@constants/masterData';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Card, Col, Form, Modal, Row } from 'antd';
import React, { useEffect } from 'react';

const DetailPublisherModal = ({ open, onCancel, dataDetail }) => {
    const [form] = Form.useForm();
    const translate = useTranslate();
    const statusValue = translate.formatKeys(statusUserOptions, ['label']);

    const handleOnCancel = () => {
        onCancel();
    };

    useEffect(() => {
        if (!form || !dataDetail) return;

        form.setFieldsValue({
            ...dataDetail,
            fullName: dataDetail?.account?.fullName,
            username: dataDetail?.account?.username,
            email: dataDetail?.account?.email,
            phone: dataDetail?.account?.phone,
            avatarPath: dataDetail?.account?.avatarPath,
            status: dataDetail?.status,
        });
    }, [dataDetail]);

    return (
        <Modal
            centered
            open={open}
            onCancel={handleOnCancel}
            width={1000}
            bodyStyle={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'start',
                paddingTop: '12px',
                height: '700px',
                overflowY: 'auto',
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
            }}
            footer={[]}
            title={translate.formatMessage(commonMessage.publisher)}
        >
            <BaseForm form={form} style={{ width: '100%' }}>
                <Card>
                    <Row gutter={16} justify={'flex-start'}>
                        <Col span={12}>
                            <TextField
                                label={translate.formatMessage(commonMessage.username)}
                                name="username"
                                disabled
                                readOnly
                            />
                        </Col>
                        <Col span={12}>
                            <TextField
                                label={translate.formatMessage(commonMessage.fullName)}
                                name="fullName"
                                disabled
                                readOnly
                            />
                        </Col>
                        <Col span={12}>
                            <TextField
                                label={translate.formatMessage(commonMessage.email)}
                                name="email"
                                disabled
                                readOnly
                            />
                        </Col>
                        <Col span={12}>
                            <TextField
                                label={translate.formatMessage(commonMessage.phone)}
                                name="phone"
                                disabled
                                readOnly
                            />
                        </Col>
                        <Col span={12}>
                            <SelectField
                                disabled
                                readOnly
                                name={['status']}
                                label="Trạng thái"
                                allowClear={false}
                                options={statusValue}
                            />
                        </Col>
                        <Col span={24}>
                            <RichTextField
                                disabled
                                readOnly
                                style={{ height: 300, marginBottom: 60 }}
                                label={translate.formatMessage(commonMessage.publisherIntro)}
                                name="intro"
                                type="textarea"
                                placeholder={translate.formatMessage(commonMessage.publisherIntro)}
                            />
                        </Col>
                    </Row>
                </Card>
            </BaseForm>
        </Modal>
    );
};

export default DetailPublisherModal;