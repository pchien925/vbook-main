import { Button, Col, Form, Modal, Row, Typography } from 'antd';
import React from 'react';
import { BaseForm } from '../BaseForm';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import { ExclamationCircleFilled } from '@ant-design/icons';
import PasswordField from '../PasswordField';

const ModelReset = ({ open, close }) => {
    const [form] = Form.useForm();
    const { execute: resetAll } = useFetch(apiConfig.manual.reset, {
        immediate: false,
    });

    const handleFinish = (values) => {
        resetAll({
            data: values,
            onCompleted: (response) => {
                showSucsessMessage("Đặt lại thành công!");
                handleCancel();
                window.location.reload();
            },
            onError: (error) => {
                const errorCode = error?.response?.data?.code;
                if (errorCode === "ERROR-MANAGEMENT-0001") {
                    showErrorMessage('Mật khẩu không đúng.');
                } else {
                    showErrorMessage('Đặt lại thất bại!');
                }
            },
        });
    };

    const handleCancel = (values) => {
        close();
        form.resetFields();
    };

    return (
        <Modal
            title={
                <Typography.Title level={5} style={{ margin: 0, display: 'flex', alignItems: 'start', gap: 10, marginBottom: 20 }}>
                    <ExclamationCircleFilled style={{ color: '#faad14', fontSize: 22 }} />
                    Bạn có chắc chắn muốn đặt lại hệ thống không?
                </Typography.Title>
            }
            cancelButtonProps={{ danger: true }}
            open={open}
            width={432}
            onCancel={handleCancel}
            closeIcon={null}
            footer={null}
            maskClosable={false}
        >
            
            <BaseForm
                form={form}
                onFinish={(values) => {
                    handleFinish(values);
                }}
                size="100%"
            >
                <div style={{ marginTop: 10 }}>
                    <Row gutter={10} align="bottom">
                        <Col span={24}>
                            <PasswordField
                                name="password"
                                label="Mật khẩu"
                                required
                            />
                        </Col>
                    </Row>
                    <Row justify={'end'} style={{ gap: 10 }}>
                        <Button onClick={handleCancel}>Hủy</Button>
                        <Button key="submit" htmlType="submit" type="primary">
                            Xác nhận
                        </Button>
                    </Row>
                </div>
            </BaseForm>
        </Modal>
    );
};

export default ModelReset;
