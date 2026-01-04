import { BaseForm } from '@components/common/form/BaseForm';
import RichTextField from '@components/common/form/RichTextField';
import SelectField from '@components/common/form/SelectField';
import TextField from '@components/common/form/TextField';
import {
    STATUS_ACTIVE,
} from '@constants';
import { statusOptions } from '@constants/masterData';
import useBasicForm from '@hooks/useBasicForm';
import useTranslate from '@hooks/useTranslate';
import { Card, Col, Row } from 'antd';
import React, { useEffect } from 'react';
import { defineMessages, FormattedMessage } from 'react-intl';

const message = defineMessages({
    objectName: 'Danh mục',
});

const CategoryForm = (props) => {
    const translate = useTranslate();
    const { formId, actions, dataDetail, onSubmit, setIsChangedFormValues, groups, branchs, isEditing } = props;
    const statusValue = translate.formatKeys(statusOptions, ['label']);
    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });

    useEffect(() => {
        form.setFieldsValue({
            ...dataDetail,
            name: dataDetail?.name,
            description: dataDetail?.description,
            status: dataDetail?.status || STATUS_ACTIVE,
        });
    }, [dataDetail, form]);

    const handleSubmit = (values) => {
        return mixinFuncs.handleSubmit({
            ...values,
        });
    };


    return (
        <BaseForm id={formId} onFinish={handleSubmit} form={form} onValuesChange={onValuesChange} size={1100}>
            <Card className="card-form" bordered={false}>
                <Row gutter={16}>
                    <Col span={12}>
                        <TextField 
                            label={<FormattedMessage defaultMessage="Tên danh mục" />}
                            name="name"
                            required
                            form={form}
                        />
                    </Col>
                    <Col span={12}>
                        <SelectField
                            name="status"
                            label={<FormattedMessage defaultMessage="Trạng thái" />}
                            allowClear={false}
                            options={statusValue}
                            disabled={!isEditing}       
                        />
                    </Col>
                    <Col span={24}>
                        <RichTextField
                            label={<FormattedMessage defaultMessage="Mô tả" />}
                            labelAlign="left"
                            name="description"
                            style={{ height: 400, marginBottom: 70 }}
                            required
                        />
                    </Col>
                </Row>
                <div className="footer-card-form">{actions}</div>
            </Card>
        </BaseForm>
    );
};

export default CategoryForm;
