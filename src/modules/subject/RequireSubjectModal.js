import React, { useState } from 'react';
import { Button, Col, Modal, Row, Card } from 'antd';
import TextField from '@components/common/form/TextField';
import { BaseForm } from '@components/common/form/BaseForm';
import useBasicForm from '@hooks/useBasicForm';
import { SaveOutlined, StopOutlined } from '@ant-design/icons';

const RequireSubjectModal = ({ open, close, onSubmit, isSubmitting }) => {
    const [isChangedFormValues, setIsChangedFormValues] = useState(false);
    const { form, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });

    const handleCancel = () => {
        form.resetFields();
        close();
    };

    const handleSubmit = (values) => {
        onSubmit(values.note); 
        form.resetFields(); 
        close(); 
    };

    return (
        <Modal
            title={<span style={{ fontSize: '24px' }}>Yêu cầu duyệt Khóa học</span>}
            open={open}
            onCancel={handleCancel}
            footer={null}
            maskClosable={false}
            width={600}
            destroyOnClose
        >
            <BaseForm 
                form={form} 
                onFinish={handleSubmit} 
                onValuesChange={onValuesChange}
                layout="vertical"
                style={{ width: '100%' }}
            >
                <Row gutter={16}>
                    <Col span={24}>
                        <TextField
                            label="Nội dung thay đổi"
                            name="note"
                            type="textarea"
                            style={{ width: '100%', maxHeight: '400px', minHeight: '150px' }}
                            rules={[{ required: true, message: 'Vui lòng nhập nội dung thay đổi' }]}
                            maxLength={255}
                        />
                    </Col>
                </Row>
                <div className="footer-card-form">
                    <Row justify="end" gutter={12}>
                        <Col>
                            <Button
                                danger
                                key="cancel"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (isChangedFormValues) {
                                        Modal.confirm({
                                            title: 'Xác nhận hủy',
                                            content: 'Bạn có chắc chắn muốn hủy không?',
                                            cancelButtonProps: { danger: true },
                                            onOk: () => {
                                                setIsChangedFormValues(false);
                                                close();
                                            },
                                            okText: 'Có',
                                            cancelText: 'Không',
                                        });
                                    } else {
                                        close();
                                    }
                                }}
                                icon={<StopOutlined />}
                            >
                                Hủy
                            </Button>
                        </Col>
                        <Col>
                            <Button
                                key="submit"
                                htmlType="submit"
                                type="primary"
                                loading={isSubmitting}
                                disabled={!isChangedFormValues}
                                icon={<SaveOutlined />}
                            >
                                Đồng ý
                            </Button>
                        </Col>
                    </Row>
                </div>
            </BaseForm>
        </Modal>
    );
};

export default RequireSubjectModal;