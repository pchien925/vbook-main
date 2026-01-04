import ListPage from '@components/common/layout/ListPage';
import React, { useEffect, useState } from 'react';
import PageWrapper from '@components/common/layout/PageWrapper';
import { AppConstants, DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import BaseTable from '@components/common/table/BaseTable';
import dayjs from 'dayjs';
import { TeamOutlined, UserOutlined, EditOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, Tag, Modal, Card, Row, Col, notification } from 'antd';
import { generatePath, useNavigate } from 'react-router-dom';
import { convertDateTimeToString, convertStringToDateTime } from '@utils/dayHelper';
import { convertUtcToLocalTime, orderNumber } from '@utils';
import routes from './routes';
import classNames from 'classnames';
import styles from './AccountGroup.module.scss';
import { statusOptions, statusSubjectOptions } from '@constants/masterData';
import { FieldTypes } from '@constants/formConfig';
import { commonMessage } from '@locales/intl';
import { showErrorMessage } from '@services/notifyService';
import AvatarField from '@components/common/form/AvatarField';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import { BaseForm } from '@components/common/form/BaseForm';
import TextField from '@components/common/form/TextField';
import useFetch from '@hooks/useFetch';
import { useForm } from 'antd/es/form/Form';

const message = defineMessages({
    objectName: 'nhóm tài khoản',
    code: 'Mã Khóa học',
    id: 'Id',
    deleteSuccess: 'Xóa {objectName} thành công',
    deleteTitle: 'Bạn muốn xóa {objectName} này?',
    ok: { id: 'common.ok', defaultMessage: 'Đồng ý' },
    cancel: { id: 'common.cancel', defaultMessage: 'Hủy' },
});

const AccountGroupListPage = () => {
    const translate = useTranslate();
    const navigate = useNavigate();
    const statusValue = translate.formatKeys(statusOptions, ['label']);
    const [form] = useForm();
    const intl = useIntl();
    const { data, mixinFuncs, queryFilter, loading, pagination, changePagination, setLoading } = useListBase({
        apiConfig: apiConfig.accountGroup,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(message.objectName),
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                try {
                    if (response.result === true) {
                        return {
                            data: response.data.content,
                            total: response.data.totalElements,
                        };
                    }
                } catch (error) {
                    return [];
                }
            };
            // funcs.onSaveError = (err) => {
            //     if (err.code === 'ERROR-COURSE-ERROR-0001') {
            //         showErrorMessage('Khóa học đã được liên kết với khóa học');
            //         mixinFuncs.setSubmit(false);
            //     } else {
            //         mixinFuncs.handleShowErrorMessage(err, showErrorMessage);
            //         mixinFuncs.setSubmit(false);
            //     }
            // };
            funcs.handleDeleteItemError = (error) => {
                if (error.response?.data?.code === 'ERROR-COURSE-ERROR-0001') {
                    showErrorMessage('Khóa học đã được liên kết với khóa học');
                    // mixinFuncs.setSubmit(false);
                    setLoading(false);
                } else {
                    showErrorMessage(error?.response?.data?.message);
                    // mixinFuncs.setSubmit(false);
                    setLoading(false);
                }
            };
            funcs.additionalActionColumnButtons = () => ({
                user: ({ id, name, status }) => {
                    const hasPerm = funcs.hasPermission([apiConfig.accountGroupPermission.getList.permissionCode]);
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.accountGroupPermission)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(
                                        routes.accountGroupPermissionListPage.path + `?accountGroupId=${id}&name=${name}`,
                                    );
                                }}
                                disabled={!hasPerm}
                            >
                                <TeamOutlined style={{ color: hasPerm ? undefined : 'grey' }}/>
                            </Button>
                        </BaseTooltip>
                    );
                },
                deleteName: ({ id, name }) => {
                    const hasPerm = funcs.hasPermission([apiConfig.accountGroup.delete.permissionCode]);
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.deleteAccountGroup)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    showDeleteItemConfirm(id, name);
                                }}
                                disabled={!hasPerm}
                            >
                                <DeleteOutlined style={{ color: hasPerm ? 'red' : 'gray' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                edit: ({ id, name, status }) => {   
                    const hasPerm = funcs.hasPermission([apiConfig.accountGroup.update.permissionCode]);
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.accountGroupPermission)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const itemToEdit = { id, name, status };
                                    showModal(true, name, itemToEdit);
                                }}
                                disabled={!hasPerm}
                            >
                                <EditOutlined style={{ color: hasPerm ? undefined : 'gray' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
        },
    });

    const showDeleteItemConfirm = (id, name) => {
        if (!apiConfig.accountGroup.delete) throw new Error('apiConfig.delete is not defined');

        Modal.confirm({
            title: intl.formatMessage(message.deleteTitle, { objectName: name }),
            content: '',
            okText: intl.formatMessage(message.ok),
            cancelText: intl.formatMessage(message.cancel),
            centered: true,
            onOk: () => {
                mixinFuncs.handleDeleteItem(id);
            },
        });
    };

    const breadRoutes = [{ breadcrumbName: translate.formatMessage(commonMessage.accountGroupName) }];
    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.accountGroupName),
            colSpan: 6,
        },
        {
            key: 'status',
            placeholder: translate.formatMessage(commonMessage.status),
            type: FieldTypes.SELECT,
            options: statusValue,
            submitOnChanged: true,
        },
    ];
    const handleOnClick = (event, record) => {
        event.preventDefault();
        navigate(`./lecture/${record.id}?subjectName=${record.name}`);
    };

    const columns = [
        {
            title: translate.formatMessage(commonMessage.accountGroupName),
            dataIndex: 'name',
        },
        mixinFuncs.renderStatusColumn({ width: '120px' }),
        mixinFuncs.renderActionColumn(
            {
                user: true,
                edit: true,
                deleteName: true,
            },
            { width: '120px' },
        ),
    ];

    const [isModalVisible, setIsModalVisible] = React.useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const showModal = (editing = false, name = '', values = {}) => {
        setIsEditing(editing);
        if (!editing) {
            form.resetFields();
        } else {
            setDataa(values);
            form.setFieldsValue({ ...values });
        }
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const { execute: create, loading: loadingCreate } = useFetch(apiConfig.accountGroup.create, {
        immediate: false,
    });

    const { execute: update, loading: loadingUpdate } = useFetch(apiConfig.accountGroup.update, {
        immediate: false,
    });
    const [dataa, setDataa] = useState([]);

    const handleSubmit = (values) => {
        if (isEditing) {
            update({
                data: { ...values, id: dataa.id },
                onCompleted: (response) => {
                    mixinFuncs.getList();
                    notification.success({
                        message: 'Cập nhật thành công',
                        description: 'Đã cập nhật nhóm tài khoản thành công',
                    });
                    handleCancel();
                },
                onError: (err) => {
                    console.log(err);
                },
            });
        } else {
            create({
                data: { ...values },
                onCompleted: (response) => {
                    mixinFuncs.getList();
                    notification.success({
                        message: 'Thêm mới thành công',
                        description: 'Đã thêm nhóm tài khoản thành công',
                    });
                    handleCancel();
                },
                onError: (err) => {
                    console.log(err);
                },
            });
        }
    };
    return (
        <PageWrapper routes={breadRoutes}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                actionBar={
                    mixinFuncs.hasPermission([apiConfig.accountGroup.create.permissionCode]) && (
                        <>
                            <Button type="primary" onClick={() => showModal(false)}>
                                <PlusOutlined /> Thêm mới
                            </Button>
                            <Modal
                                title={isModalVisible ? (isEditing ? 'Cập nhật tài khoản' : 'Thêm mới tài khoản') : ''}
                                open={isModalVisible}
                                onCancel={handleCancel}
                                footer={null}
                            >
                                <BaseForm form={form} onFinish={handleSubmit}>
                                    <Row gutter={10}>
                                        <Col span={14}>
                                            <TextField
                                                label={<FormattedMessage defaultMessage="Tên nhóm" />}
                                                required
                                                name="name"
                                            />
                                        </Col>
                                    </Row>

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginRight: '337px' }}>
                                        <Button
                                            htmlType="submit"
                                            className="footer-card-form"
                                            style={{
                                                background: '#4096ff',
                                                color: 'white',
                                            }}
                                        >
                                            {isEditing ? 'Cập nhật' : 'Thêm mới'}
                                        </Button>
                                    </div>
                                </BaseForm>
                            </Modal>
                        </>
                    )}
                baseTable={
                    <BaseTable
                        onChange={changePagination}
                        pagination={pagination}
                        loading={loading}
                        dataSource={data}
                        columns={columns}
                    />
                }
            />
        </PageWrapper>
    );
};

export default AccountGroupListPage;
