import ListPage from '@components/common/layout/ListPage';
import React, { useEffect } from 'react';
import PageWrapper from '@components/common/layout/PageWrapper';
import { AppConstants, DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { defineMessages, useIntl } from 'react-intl';
import BaseTable from '@components/common/table/BaseTable';
import dayjs from 'dayjs';
import { TeamOutlined, UserOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, Modal, Tag } from 'antd';
import { generatePath, useNavigate, useSearchParams } from 'react-router-dom';
import { convertDateTimeToString, convertStringToDateTime } from '@utils/dayHelper';
import { convertUtcToLocalTime, orderNumber, validatePermission } from '@utils';
import routes from '../routes';
import classNames from 'classnames';
import styles from './AccountGroupPermission.module.scss';
import { statusOptions, statusSubjectOptions } from '@constants/masterData';
import { FieldTypes } from '@constants/formConfig';
import { commonMessage } from '@locales/intl';
import { showErrorMessage } from '@services/notifyService';
import AvatarField from '@components/common/form/AvatarField';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import useDisclosure from '@hooks/useDisclosure';
import ModalPermissionCreate from '@components/common/form/Modal/ModalPermissionCreate';
import useAuth from '@hooks/useAuth';
import useFetch from '@hooks/useFetch';

const message = defineMessages({
    objectName: { id: 'common.objectName', defaultMessage: 'nhóm tài khoản' },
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
    const [searchParams] = useSearchParams();
    const groupName = searchParams.get('name');
    const accountGroupId = searchParams.get('accountGroupId');
    const statusValue = translate.formatKeys(statusOptions, ['label']);
    const { permissionCodes } = useAuth();
    const intl = useIntl();
    const permission = validatePermission(apiConfig.accountGroupPermission?.create?.baseURL);
    const [openedModal, handlerModal] = useDisclosure(false);
    const { data, mixinFuncs, queryFilter, loading, pagination, changePagination, setLoading, serializeParams } =
        useListBase({
            apiConfig: apiConfig.accountGroupPermission,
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
                    deleteName: (record) => {
                        const hasPerm = funcs.hasPermission([apiConfig.accountGroupPermission.delete.permissionCode]);
                        return (
                            <BaseTooltip title={translate.formatMessage(commonMessage.deleteAccountGroupPermission)}>
                                <Button
                                    type="link"
                                    style={{ padding: '0' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        showDeleteItemConfirm(record?.id, record?.account?.fullName); 
                                    }}
                                    disabled={!hasPerm}
                                >
                                    <DeleteOutlined style={{ color: hasPerm ? 'red' : 'gray' }} />
                                </Button>
                            </BaseTooltip>
                        );
                    },
                });
                funcs.changeFilter = (filter) => {
                    mixinFuncs.setQueryParams(
                        serializeParams({
                            ...filter,
                            accountGroupId,
                        }),
                    );
                };
            },
        });

    const showDeleteItemConfirm = (id, fullName) => {
        if (!apiConfig.accountGroupPermission.delete) throw new Error('apiConfig.delete is not defined');

        Modal.confirm({
            title: intl.formatMessage(message.deleteTitle, { objectName: fullName }),
            content: '',
            okText: intl.formatMessage(message.ok),
            cancelText: intl.formatMessage(message.cancel),
            centered: true,
            onOk: () => {
                mixinFuncs.handleDeleteItem(id);
            },
        });
    };

    const breadRoutes = [
        {
            breadcrumbName: translate.formatMessage(commonMessage.accountGroupName),
            path: generatePath(routes.accountGroupListPage.path),
        },
        {
            breadcrumbName: translate.formatMessage(commonMessage.accountGroupPermission),
        },
    ];

    const { execute: getAccountList, data: accountList } = useFetch(apiConfig.account.autocomplete, {
        immediate: false,
        mappingData: ({ data }) => data?.content?.map((item) => ({ value: item.id, label: item.fullName })),
    });

    useEffect(() => {
        getAccountList({
            params: {
                accountGroupId,
            },
        });
    }, [data]);

    const searchFields = [
        {
            key: 'accountId',
            placeholder: translate.formatMessage(commonMessage.fullName),
            type: FieldTypes.SELECT,
            options: accountList,
            colSpan: 5,
        },
    ];
    const handleOnClick = (event, record) => {
        event.preventDefault();
        navigate(`./lecture/${record.id}?subjectName=${record.name}`);
    };

    const columns = [
        {
            title: '#',
            dataIndex: ['account', 'avatarPath'],
            align: 'center',
            width: 100,
            render: (avatar) => {
                return (
                    <AvatarField
                        size="large"
                        icon={<UserOutlined />}
                        src={avatar ? `${AppConstants.contentRootUrl}${avatar}` : null}
                    />
                );
            },
        },
        { title: translate.formatMessage(commonMessage.fullName), dataIndex: ['account', 'fullName'] },
        mixinFuncs.renderActionColumn(
            {
                deleteName: true,
            },
            { width: '120px' },
        ),
    ];
    return (
        <div>
            <PageWrapper routes={breadRoutes}>
                <ListPage
                    title={
                        <span style={{ paddingTop: 20, display: 'block' }}>
                            {translate.formatMessage(commonMessage.accountGroupName)}: {groupName}
                        </span>
                    }
                    searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                    // actionBar={mixinFuncs.renderActionBar()}
                    actionBar={
                        permissionCodes.includes(apiConfig.accountGroupPermission?.create?.permissionCode) ? (
                            <Button
                                onClick={() => handlerModal.open()}
                                htmlType="submit"
                                type="primary"
                                style={{ marginBottom: 10 }}
                            >
                                <PlusOutlined /> Thêm mới
                            </Button>
                        ) : (
                            <></>
                        )
                    }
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
            <ModalPermissionCreate
                open={openedModal}
                close={() => handlerModal.close()}
                title="Chọn người dùng để thêm vào nhóm"
                name="accountId"
                label={'Tài khoản'}
                apiGetList={apiConfig.account.autocomplete}
                getList={() => mixinFuncs.getList()}
            />
        </div>
    );
};

export default AccountGroupListPage;
