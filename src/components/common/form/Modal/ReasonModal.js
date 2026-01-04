import React, { useState } from 'react';
import { Button, Col, Modal, Row } from 'antd';
import TextField from '@components/common/form/TextField';
import { BaseForm } from '@components/common/form/BaseForm';
import useBasicForm from '@hooks/useBasicForm';

const ReasonModal = ({ 
    open, 
    close,
    title,
    onSubmit,
    isSubmitting,
}) => {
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
    };
    return (
        <Modal
            title={<span style={{ fontSize: '24px' }}>{title}</span>}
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
                            label="Lý do"
                            name="note"
                            type="textarea"
                            style={{ width: '100%', maxHeight: '400px', minHeight: '150px' }}
                            rules={[{ required: true, message: 'Vui lòng nhập lý do' }]}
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
                                            title: 'Bạn có chắc chắn muốn hủy bỏ thay đổi?',
                                            onOk: () => handleCancel(),
                                        });
                                    } else {
                                        handleCancel();
                                    } 
                                }}
                                disabled={isSubmitting}
                            >
                                Hủy bỏ
                            </Button>
                        </Col>
                        <Col>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={isSubmitting}
                            >
                                Xác nhận
                            </Button>
                        </Col>
                    </Row>
                </div>
            </BaseForm>
        </Modal>
    );
};

export default ReasonModal;