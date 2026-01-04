import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import React, { useEffect } from 'react';
import BaseTable from '@components/common/table/BaseTable';
import { DEFAULT_TABLE_ITEM_SIZE, KIND_GROUP_PERMISSION_ADMIN, KIND_GROUP_PERMISSION_ALL } from '@constants';
import PageWrapper from '@components/common/layout/PageWrapper';
import ListPage from '@components/common/layout/ListPage';
import { FieldTypes } from '@constants/formConfig';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { useLocation, useNavigate } from 'react-router-dom';
import { kindGroupPermissionOptions } from '@constants/masterData';
import { Button } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import { showErrorMessage } from '@services/notifyService';
import useAuth from '@hooks/useAuth';

const GroupPermissionListPage = () => {
    const translate = useTranslate();
    const location = useLocation();
    const navigate = useNavigate();
    const { profile } = useAuth();
    const kindGroupPermissionValues = translate.formatKeys(kindGroupPermissionOptions, ['label']);
    const objectName = translate.formatMessage(commonMessage.groupPermission);
    const { data, mixinFuncs, queryFilter, loading, setLoading, pagination } = useListBase({
        apiConfig: apiConfig.groupPermission,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: objectName,
        },
        override: (funcs) => {
            const getCreateLink = funcs.getCreateLink;
            funcs.getCreateLink = () => {
                return getCreateLink() + `?kind=${queryFilter.kind || KIND_GROUP_PERMISSION_ADMIN}`;
            };
            const getItemDetailLink = funcs.getItemDetailLink;
            funcs.getItemDetailLink = (dataRow) => {
                return getItemDetailLink(dataRow) + `?kind=${queryFilter.kind || KIND_GROUP_PERMISSION_ADMIN}`;
            };
            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ kind: KIND_GROUP_PERMISSION_ADMIN, ...params });
            };
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    return {
                        data: response.data.content,
                        total: response.data.totalElements,
                    };
                }
            };
            funcs.handleDeleteItemError = (error) => {
                if (error.response?.data?.code === 'ERROR-GROUP-0004') {
                    showErrorMessage('Tồn tại tài khoản với nhóm này!');
                    setLoading(false);
                }
            };
            funcs.additionalActionColumnButtons = (dataRow) => ({
                editGroupPermission: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.groupPermission.update?.permissionCode]);
                    const isSuperAdmin = profile?.isSuperAdmin === true;
                    return (
                        <BaseTooltip type="edit" objectName={objectName}>
                            <Button
                                type="link"
                                disabled={!hasPerm || !isSuperAdmin}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (hasPerm) {
                                        navigate(funcs.getItemDetailLink(record), {
                                            state: { action: 'edit', prevPath: location.pathname },
                                        });
                                    }
                                }}
                                style={{ padding: 0 }}
                            >
                                <EditOutlined style={{ color: hasPerm || isSuperAdmin ? undefined : 'grey' }}/>
                            </Button>
                        </BaseTooltip>
                    );
                },
                deleteGroupPermission: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.groupPermission.delete?.permissionCode]);
                    if (record.isSystemRole) return null;
                    const isSuperAdmin = profile?.isSuperAdmin === true;
                    return (
                        <BaseTooltip type="delete" objectName={objectName}>
                            <Button
                                type="link"
                                disabled={!hasPerm || !isSuperAdmin}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (hasPerm) {
                                        funcs.showDeleteItemConfirm(record.id);
                                    }
                                }}
                                style={{ padding: 0 }}
                            >
                                <DeleteOutlined style={{ color: hasPerm && isSuperAdmin ? 'red' : 'grey' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
        },
    });

    const columns = [
        { title: translate.formatMessage(commonMessage.Name), dataIndex: 'name' },
        { title: translate.formatMessage(commonMessage.description), dataIndex: 'description' },

        mixinFuncs.renderActionColumn({ editGroupPermission: true, deleteGroupPermission: true }, { width: '130px' }),
    ];

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.groupName),
            colSpan: 6,
        },
        {
            key: 'kind',
            type: FieldTypes.SELECT,
            placeholder: translate.formatMessage(commonMessage.kind),
            options: kindGroupPermissionValues,
            submitOnChanged: true,
            allowClear: false,
            colSpan: 6,
        },
    ];


    return (
        <PageWrapper routes={[{ breadcrumbName: 'Quyền' }]}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: { kind: KIND_GROUP_PERMISSION_ADMIN, ...queryFilter } })}
                actionBar={profile?.isSuperAdmin ? mixinFuncs.renderActionBar() : null}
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

export default GroupPermissionListPage;
