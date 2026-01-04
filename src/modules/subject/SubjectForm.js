import { BaseForm } from '@components/common/form/BaseForm';
import SelectField from '@components/common/form/SelectField';
import TextField from '@components/common/form/TextField';
import { statusOptions, statusSubjectOptions } from '@constants/masterData';
import useBasicForm from '@hooks/useBasicForm';
import useTranslate from '@hooks/useTranslate';
import { Card, Col, Form, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { convertRTE, replaceURLPlaceholder } from '@utils';
import { AppConstants, urlVariable } from '@constants';
import RichTextField from '@components/common/form/RichTextField';
import CropImageField from '@components/common/form/CropImageField';
import useFetch from '@hooks/useFetch';
import apiConfig from '@constants/apiConfig';
import { showErrorMessage } from '@services/notifyService';
import { commonMessage } from '@locales/intl';
import AutoCompleteField from '@components/common/form/AutoCompleteField';
import CropImageSubjectField from '@components/common/form/CropImageSubjectField';

const SubjectForm = (props) => {
    const translate = useTranslate();
    const { formId, actions, onSubmit, dataDetail, setIsChangedFormValues, isEditing } = props;
    const [imageUrl, setImageUrl] = useState(null);
    const { execute: executeUpFile } = useFetch(apiConfig.file.upload);

    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });
    const handleSubmit = (values) => {
        if (!values.status) {
            values.status = 0;
        }
        values.isFree = Number(values.isFree);
        return mixinFuncs.handleSubmit({ ...values, avatarPath: imageUrl, categoryId: values.category.id });
    };

    const handleImageChange = (newImageUrl) => {
        setImageUrl(newImageUrl);
        form.setFieldsValue({ avatarPath: newImageUrl });
        onValuesChange();
    };

    const uploadFile = (file, onSuccess, onError) => {
        executeUpFile({
            data: {
                type: 'AVATAR',
                file: file,
            },
            onCompleted: (response) => {
                if (response.result === true) {
                    onSuccess();
                    handleImageChange(response.data.filePath);
                }
                console.log(response);
            },
            onError: (error) => {
                if (error.code == 'ERROR-FILE-FORMAT-INVALID') {
                    showErrorMessage('File upload ảnh không hợp lệ!');
                }
                console.log(error);
            },
        });
    };

    useEffect(() => {
        form.setFieldsValue({
            ...dataDetail,
            isFree: dataDetail.isFree === 1,
        });
        setImageUrl(dataDetail.avatarPath);
    }, [dataDetail]);

    useEffect(() => {
        if (dataDetail && isEditing) {
            form.setFieldsValue({
                ...dataDetail,
            });
        }
    }, [dataDetail]);

    return (
        <BaseForm formId={formId} onFinish={handleSubmit} form={form} onValuesChange={onValuesChange}>
            <Card className="card-form" bordered={false}>
                <Row gutter={16}>
                    <Col span={12}>
                        <CropImageSubjectField
                            label={translate.formatMessage(commonMessage.avatar)}
                            name="avatarPath"
                            imageUrl={imageUrl && `${AppConstants.contentRootUrl}${imageUrl}`}
                            aspect={899 / 500}
                            uploadFile={uploadFile}
                        />
                    </Col>
                </Row>
                <Row gutter={10} align={'bottom'}>
                    <Col span={12}>
                        <TextField label={<FormattedMessage defaultMessage="Tên Khóa học" />} required name="name" />
                    </Col>
                    <Col span={12}>
                        <TextField required label={<FormattedMessage defaultMessage="Mã Khóa học" />} name="code" />
                    </Col>
                    <Col span={12}>
                        <AutoCompleteField
                            required
                            label={<FormattedMessage defaultMessage="Danh mục" />}
                            name={["category", "id"]}
                            apiConfig={apiConfig.category.autocomplete}
                            mappingOptions={(item) => ({ value: item.id, label: item.name })}
                            initialSearchParams={{ kind: 1 }}
                            searchParams={(text) => ({ fullName: text })}
                        />
                    </Col>
                    <Col span={12}>
                        <Form.Item>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Form.Item
                                    name="isFree"
                                    valuePropName="checked"
                                    noStyle
                                    onChange={(e) => {
                                        if (!e.target.checked) {
                                            form.setFieldsValue({ isFree: false });
                                            console.log(e.target.checked);
                                        }
                                    }}
                                >
                                    <Switch
                                        onChange={(checked) => {
                                            if (!checked) {
                                                form.setFieldsValue({ isFree: false });
                                            }
                                        }}
                                    />
                                </Form.Item>
                                <span>Công khai</span>
                            </div>
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                        <RichTextField
                            style={{ height: 300, marginBottom: 60 }}
                            label={<FormattedMessage defaultMessage="Mô tả" />}
                            name="description"
                            type="textarea"
                            showModal={true}
                        />
                    </Col>
                </Row>

                <div className="footer-card-form">{actions}</div>
            </Card>
        </BaseForm>
    );
};

export default SubjectForm;
