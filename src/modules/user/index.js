import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import { Button } from 'antd';
import React from 'react';
import BaseTable from '@components/common/table/BaseTable';

import { UserOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { AppConstants, DEFAULT_TABLE_ITEM_SIZE, KIND_GROUP_PERMISSION_ADMIN } from '@constants';
import PageWrapper from '@components/common/layout/PageWrapper';
import ListPage from '@components/common/layout/ListPage';
import { defineMessages, useIntl } from 'react-intl';
import useTranslate from '@hooks/useTranslate';
import AvatarField from '@components/common/form/AvatarField';
import { commonMessage } from '@locales/intl';
import useAuth from '@hooks/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { FieldTypes } from '@constants/formConfig';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import TextField from '@components/common/form/TextField';
import useFetch from '@hooks/useFetch';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';

const message = defineMessages({
    synchronizeSucces: 'Đồng bộ thành công !',
    synchronizeFailed: 'Đồng bộ thất bại !',
});

const UserAdminListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const { isAdmin, profile, isEnableLoginSSO } = useAuth();
    const location = useLocation();
    const { pathname: pagePath } = useLocation();
    const search = location.search;
    const intl = useIntl();
    const navigate = useNavigate();
    const { data, mixinFuncs, queryFilter, loading, pagination, serializeParams } = useListBase({
        apiConfig: {
            getList: apiConfig.account.getList,
            getById: apiConfig.account.getById,
            create: apiConfig.account.createAdmin,
            update: apiConfig.account.updateAdmin,
            delete: apiConfig.account.delete,
        },
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    return {
                        data: response.data.content,
                        total: response.data.totalElements,
                    };
                }
            };
            funcs.getCreateLink = (record) => {
                return `${pagePath}/create${search}`;
            };
            funcs.getItemDetailLink = (dataRow) => {
                return `${pagePath}/${dataRow.id}${search}`;
            };
            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ ...params, kind: KIND_GROUP_PERMISSION_ADMIN });
            };
            funcs.additionalActionColumnButtons = (dataRow) => ({
                deleteAdmin: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.account.delete.permissionCode]);
                    if (record.isSuperAdmin) return null;
                    return (
                        <BaseTooltip type="delete" objectName={'Người dùng'}>
                            <Button
                                type="link"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    mixinFuncs.showDeleteItemConfirm(record.id);
                                }}
                                disabled={!hasPerm}
                                style={{ padding: 0 }}
                            >
                                <DeleteOutlined style={{ color: !hasPerm ? 'gray' : 'red' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                editAdmin: (dataRow) => {
                    const hasPerm = funcs.hasPermission([apiConfig.account.updateAdmin.permissionCode]);
                    return (
                        <BaseTooltip type="edit" objectName={'Người dùng'}>
                            <Button
                                type="link"
                                style={{ padding: 0, verticalAlign: 'middle', marginBottom: '7px' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(mixinFuncs.getItemDetailLink(dataRow), {
                                        state: { action: 'edit', prevPath: location.pathname },
                                    });
                                }}
                                disabled={!hasPerm}
                            >
                                <EditOutlined style={{ color: !hasPerm ? '#ccc' : '#428ef6' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
            funcs.changeFilter = (filter) => {
                mixinFuncs.setQueryParams(
                    serializeParams({
                        ...filter,
                        kind: KIND_GROUP_PERMISSION_ADMIN,
                    }),
                );
            };
        },
    });
    const columns = [
        {
            title: '#',
            dataIndex: 'avatarPath',
            align: 'center',
            width: 100,
            render: (avatar) => {
                return (
                    <AvatarField
                        size="large"
                        icon={<UserOutlined />}
                        src={avatar ? `${AppConstants.contentRootUrlSSO}${avatar}` : null}
                    />
                );
            },
        },
        { title: translate.formatMessage(commonMessage.fullName), dataIndex: 'fullName' },
        { title: translate.formatMessage(commonMessage.username), dataIndex: 'username', width: 200 },
        {
            title: translate.formatMessage(commonMessage.email),
            dataIndex: 'email',
            width: '220px',
        },
        // isAdmin() && { title: translate.formatMessage(commonMessage.email), dataIndex: 'email' },
        {
            title: translate.formatMessage(commonMessage.phone),
            dataIndex: 'phone',
            width: '180px',
        },
        isEnableLoginSSO ? mixinFuncs.renderStatusColumn({ width: '110px' }) : { title: "Quyền", dataIndex: ['group', 'name'], width: '200px' },
        mixinFuncs.renderActionColumn(
            {
                view: isEnableLoginSSO === true ? true : false,
                editAdmin: isEnableLoginSSO === false ? true : false,
                deleteAdmin: isEnableLoginSSO === false ? true : false,
            },
            { width: '150px' },
        ),
    ];

    const searchFields = [
        {
            key: 'fullName',
            placeholder: translate.formatMessage(commonMessage.fullName),
        },
        {
            key: 'phone',
            placeholder: translate.formatMessage(commonMessage.phone),
            type: FieldTypes.STRING,
            renderItem: () => <TextField placeholder={translate.formatMessage(commonMessage.phone)} />,
        },
    ];

    const { execute: executeSynchronize } = useFetch(apiConfig.account.synchronize, { immediate: false });
    const handleSynchronize = () => {
        executeSynchronize({
            onCompleted: (res) => {
                showSucsessMessage(intl.formatMessage(message.synchronizeSucces));
                mixinFuncs.getList();
            },
            onError: (err) => {
                showErrorMessage(intl.formatMessage(message.synchronizeFailed));
            },
        });
    };

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                // actionBar={
                //     <HasPermission requiredPermissions={apiConfig.account.synchronize?.permissionCode}>
                //         <Button type="primary" onClick={handleSynchronize}>
                //             <ReloadOutlined /> {intl.formatMessage(commonMessage.synchronize)}
                //         </Button>
                //     </HasPermission>
                // }
                actionBar={(!isEnableLoginSSO && profile.isSuperAdmin)  ? mixinFuncs.renderActionBar() : null}
                baseTable={
                    <BaseTable
                        onChange={mixinFuncs.changePagination}
                        columns={columns}
                        dataSource={data}
                        loading={loading}
                        rowKey={(record) => record.id}
                        pagination={pagination}
                    />
                }
            />
        </PageWrapper>
    );
};

export default UserAdminListPage;
