import { Card, Col, Form, Row, Button } from 'antd';
import React, { useEffect, useState } from 'react';
import useBasicForm from '@hooks/useBasicForm';
import TextField from '@components/common/form/TextField';
import CropImageField from '@components/common/form/CropImageField';
import { AppConstants, DATE_FORMAT_DISPLAY, DATE_FORMAT_VALUE, DEFAULT_FORMAT, DEFAULT_FORMAT_ZERO, GROUP_KIND_ADMIN, KIND_ADMIN, STATUS_ACTIVE } from '@constants';
import useFetch from '@hooks/useFetch';
import apiConfig from '@constants/apiConfig';
import { defineMessages, FormattedMessage } from 'react-intl';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { BaseForm } from '@components/common/form/BaseForm';
import SelectField from '@components/common/form/SelectField';
import AutoCompleteField from '@components/common/form/AutoCompleteField';
import FileUploadField from '@components/common/form/FileUploadField';
import DatePickerField from '@components/common/form/DatePickerField';
import { checkEmail, checkFullName, checkPassword, checkPhone, checkUserName, formatDateLocalToUtc, formatDateString, validateDate } from '@utils';
import dayjs from 'dayjs';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import { statusUserOptions } from '@constants/masterData';
import useSettingUnit from '@hooks/useSettingUnit';
import { useNavigate } from 'react-router-dom';
import { StopOutlined } from '@ant-design/icons';
import useAuth from '@hooks/useAuth';

const message = defineMessages({
    objectName: 'group permission',
});

const UserAdminForm = (props) => {
    const translate = useTranslate();
    const { formId, actions, dataDetail, onSubmit, setIsChangedFormValues, groups, branchs, isEditing } = props;
    const { execute: executeUpFile } = useFetch(apiConfig.file.upload);
    const [imageUrl, setImageUrl] = useState(null);
    const statusValue = translate.formatKeys(statusUserOptions, ['label']);
    const navigate = useNavigate();
    const { isEnableLoginSSO } = useAuth();

    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });

    const uploadFile = (file, onSuccess, onError) => {
        executeUpFile({
            data: {
                type: 'AVATAR',
                file: file,
            },
            onCompleted: (response) => {
                if (response.result === true) {
                    onSuccess();
                    setImageUrl(response.data.filePath);
                    setIsChangedFormValues(true);
                    showSucsessMessage('Upload file thành công !');
                }
            },
            onError: (error) => {
                if (error.code == 'ERROR-FILE-FORMAT-INVALID') {
                    showErrorMessage('File upload không hợp lệ !');
                }
            },
        });
    };

    const handleSubmit = (values) => {
        return mixinFuncs.handleSubmit({ ...values, avatarPath: imageUrl });
    };

    const handleCancel = () => {
        navigate(-1);
    };

    useEffect(() => {
        if (!isEditing){
            form.setFieldsValue({
                status: STATUS_ACTIVE,
            });
        }
    }, [isEditing]);

    useEffect(() => {
        form.setFieldsValue({
            ...dataDetail,
        });
        setImageUrl(dataDetail.avatarPath);
    }, [dataDetail]);

    return (
        <BaseForm id={formId} onFinish={handleSubmit} form={form} onValuesChange={onValuesChange}>
            <Card className="card-form" bordered={false}>
                <Row gutter={16}>
                    <Col span={12}>
                        <CropImageField
                            label={translate.formatMessage(commonMessage.avatar)}
                            name="avatarPath"
                            imageUrl={imageUrl && `${AppConstants.contentRootUrlSSO}${imageUrl}`}
                            aspect={1 / 1}
                            uploadFile={uploadFile}
                            disabled={isEnableLoginSSO}
                        />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.username)}
                            name="username"
                            rules={[
                                {
                                    required: true,
                                    validator: checkUserName,
                                },
                            ]}
                            disabled={isEnableLoginSSO || isEditing}
                        />
                    </Col>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.fullName)}
                            name="fullName"
                            rules={[
                                {
                                    required: true,
                                    validator: checkFullName,
                                },
                            ]}
                            disabled={isEnableLoginSSO}
                        />
                    </Col>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.password)}
                            name="password"
                            type="password"
                            rules={[
                                {
                                    required: !isEditing ? true : false,
                                    validator: !isEditing ? checkPassword : undefined,
                                },
                            ]}
                            disabled={isEnableLoginSSO}
                        />
                    </Col>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.phone)}
                            name="phone"
                            disabled={isEnableLoginSSO}
                            rules={[
                                {
                                    required: true,  
                                    validator: checkPhone,
                                },
                            ]}
                        />
                    </Col>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.email)}
                            name="email"
                            // required={!isEditing}
                            rules={[
                                {
                                    // required: true,
                                    // validator: checkEmail,
                                },
                            ]}
                            disabled={isEnableLoginSSO}
                        />
                    </Col>
                    <Col span={12}>
                        <AutoCompleteField
                            label="Quyền"
                            name={['group', 'id']}
                            required
                            apiConfig={apiConfig.groupPermission.getGroupList}
                            mappingOptions={(item) => ({ value: item.id, label: item.name })}
                            initialSearchParams={{ kind: GROUP_KIND_ADMIN }}
                            searchParams={(text) => ({ name: text })}
                            disabled={isEnableLoginSSO || dataDetail?.isSuperAdmin}
                        />
                    </Col>
                    {/* <Col span={12}>
                        <SelectField
                            disabled
                            name={['status']}
                            label="Trạng thái"
                            allowClear={false}
                            options={statusValue}
                        />
                    </Col> */}
                </Row>
                <div className="footer-card-form">
                    {isEnableLoginSSO ? 
                        <Button style={{ marginLeft: '668px', border: '1px solid red', color: 'red' }} type="default" onClick={handleCancel}>
                            <StopOutlined />
                            Hủy
                        </Button> : actions}
                </div>
            </Card>
        </BaseForm>
    );
};

export default UserAdminForm;
