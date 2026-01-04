import {
    CheckOutlined,
    ScissorOutlined,
    DeleteOutlined,
    EditOutlined,
    LockOutlined,
    UnlockOutlined,
} from '@ant-design/icons';
import ListPage from '@components/common/layout/ListPage';
import PageWrapper from '@components/common/layout/PageWrapper';
import {
    DEFAULT_TABLE_ITEM_SIZE,
    VIDEO_LOADING,
    DEFAULT_FORMAT,
    GROUP_KIND_ADMIN,
    GROUP_KIND_PUBLISHER,
    STATUS_ACTIVE,
    STATUS_INACTIVE,
    STATUS_DELETE,
} from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { Button, Modal, Spin, Tooltip } from 'antd';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './lecture.module.scss';
import { commonMessage } from '@locales/intl';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import routes from '@routes';
import BaseTable from '@components/common/table/BaseTable';
import { FieldTypes } from '@constants/formConfig';
import { convertUtcToLocalTime } from '@utils';
import useAuth from '@hooks/useAuth';
import useFetch from '@hooks/useFetch';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import { lectureLibraryStatusOptions } from '@constants/masterData';

const LectureLibraryListPage = () => {
    const translate = useTranslate();
    const location = useLocation();
    const navigate = useNavigate();
    const { profile } = useAuth();

    const statusValue = translate.formatKeys(lectureLibraryStatusOptions, ['label']);

    const { execute: executeChangeStatus } = useFetch(apiConfig.lectureLibrary.changeStatus);
    const handleChangeStatus = (record) => {
        const isActive = record?.status === STATUS_ACTIVE;
        Modal.confirm({
            title: `Bạn có muốn ${isActive ? 'mở khóa' : 'khóa'} thư viện video này không?`,
            okText: 'Đồng ý',
            cancelText: 'Hủy',
            onOk() {
                executeChangeStatus({
                    data: { id: record?.id, newStatus: isActive ? STATUS_INACTIVE : STATUS_ACTIVE },
                    onCompleted: (response) => {
                        showSucsessMessage(`${isActive ? 'Mở khóa' : 'Khóa'} thư viện video thành công`);
                        mixinFuncs.getList();
                    },
                    onError: (err) => {
                        console.log(err);
                        showErrorMessage('Cập nhật trạng thái thất bại');
                    },
                });
            },
        });
    };

    const { data, mixinFuncs, loading, queryFilter, pagination } = useListBase({
        apiConfig: apiConfig.lectureLibrary,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(commonMessage.lectureLibrary),
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                try {
                    if (response.result === true) {
                        return {
                            data: response?.data?.content || [],
                            total: response?.data?.totalElements,
                        };
                    }
                } catch (error) {
                    return [];
                }
            };
            funcs.additionalActionColumnButtons = () => {
                return {
                    changeStatus: (dataRow) => {
                        if (dataRow?.status === STATUS_DELETE) return null;
                        const hasPerm = funcs.hasPermission([apiConfig.lectureLibrary.update.permissionCode]);
                        const isActive = dataRow.status === STATUS_ACTIVE;
                        return (
                            <BaseTooltip
                                title={isActive ? 'Khóa' : 'Mở khóa'}
                            >
                                <Button
                                    type="link"
                                    style={{ padding: 0 }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleChangeStatus(dataRow);
                                    }}
                                    disabled={!hasPerm}
                                >
                                    {isActive ? (
                                        <LockOutlined style={{ color: !hasPerm ? 'grey' : 'red' }} />
                                    ) : (
                                        <UnlockOutlined style={{ color: !hasPerm ? 'grey' : undefined }} />
                                    )}
                                </Button>
                            </BaseTooltip>
                        );
                    },
                    editVideo: (dataRow) => {
                        const hasPerm = funcs.hasPermission([apiConfig.lectureContent.getList.permissionCode]);
                        return (
                            <Tooltip title="Chỉnh sửa video" placement="bottom">
                                <Button
                                    type="link"
                                    style={{ padding: 0 }}
                                    onClick={() => {
                                        navigate(
                                            routes.lectureLibraryMediaPage.path.replace(
                                                ':lectureLibraryId',
                                                dataRow.id,
                                            ),
                                        );
                                    }}
                                    disabled={!hasPerm}
                                >
                                    <ScissorOutlined style={{ color: !hasPerm  ? 'grey' : undefined }} />
                                </Button>
                            </Tooltip>
                        );
                    },
                    editLectureLibrary: (dataRow) => {
                        const hasPerm = funcs.hasPermission([apiConfig.lectureLibrary.update.permissionCode]);
                        return (
                            <BaseTooltip type="edit" objectName={translate.formatMessage(commonMessage.lectureLibrary)}>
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
                    deleteLectureLibrary: (record) => {
                        const hasPerm = funcs.hasPermission([apiConfig.lectureLibrary.delete.permissionCode]);
                        return (
                            <BaseTooltip title={translate.formatMessage(commonMessage.deleteLectureLibrary)}>
                                <Button
                                    type="link"
                                    style={{ padding: '0' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        mixinFuncs.showDeleteItemConfirm(record.id);
                                    }}
                                    disabled={!hasPerm || record?.status === STATUS_DELETE}
                                >
                                    <DeleteOutlined style={{ color: !hasPerm || record?.status === STATUS_DELETE ? 'grey' : 'red' }} />
                                </Button>
                            </BaseTooltip>
                        );
                    },
                };
            };
            funcs.handleDeleteItemError = (err) => {
                const errorCode = err?.response?.data?.code;
                if (errorCode === 'ERROR-LECTURE-LIBRARY-0002') {
                    showErrorMessage('Không thể xóa video vì có bài học sử dụng video này');
                } else {
                    showErrorMessage('Xóa video thất bại');
                }
            };
        },
    });

    const columns = [
        {
            dataIndex: 'state',
            render(_, record) {
                if (record.kind === 1) {
                    return null;
                }

                return record.state === VIDEO_LOADING ? (
                    <Spin size="small" className={styles.spin} />
                ) : (
                    <CheckOutlined className={styles.checkout} />
                );
            },
            align: 'right',
            width: 20,
        },
        {
            title: translate.formatMessage(commonMessage.lectureLibraryName),
            dataIndex: 'name',
        },
        profile?.kind == GROUP_KIND_ADMIN && {
            title: translate.formatMessage(commonMessage.authorFullname),
            dataIndex: ['account', 'fullName'],
            width: 240,
        },

        {
            title: translate.formatMessage(commonMessage.category),
            width: 240,
            dataIndex: ['category', 'name'],
        },
        {
            title: translate.formatMessage(commonMessage.Tag),
            dataIndex: 'tag',
            width: 160,
        },
        {
            title: translate.formatMessage(commonMessage.createdDate),
            dataIndex: 'createdDate',
            width: 200,
            render(value) {
                return convertUtcToLocalTime(value, DEFAULT_FORMAT, DEFAULT_FORMAT);
            },
        },
        mixinFuncs.renderStatusColumn({ width: 140 }),
        mixinFuncs.renderActionColumn(
            {
                editVideo: true,
                changeStatus: profile?.kind == GROUP_KIND_ADMIN,
                editLectureLibrary: profile?.kind == GROUP_KIND_PUBLISHER,
                deleteLectureLibrary: true,
            },
            { width: 160 },
        ),
    ];

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.lectureLibraryName),
            colSpan: 4,
        },
        // ...(profile?.kind == GROUP_KIND_ADMIN
        //     ? [
        //         {
        //             key: 'accountId',
        //             placeholder: translate.formatMessage(commonMessage.authorFullname),
        //             type: FieldTypes.AUTOCOMPLETE,
        //             apiConfig: apiConfig.publisher.autocomplete,
        //             mappingOptions: (item) => ({
        //                 value: item.id,
        //                 label: item.account.fullName,
        //             }),
        //             searchParams: (text) => ({ fullName: text }),
        //             submitOnChanged: true,
        //         },
        //     ]
        //     : []),
        {
            key: 'tag',
            placeholder: translate.formatMessage(commonMessage.Tag),
            type: FieldTypes.AUTOCOMPLETE,
            apiConfig: apiConfig.lectureLibrary.autocompleteTag,
            mappingOptions: (item) => ({
                value: item,
                label: item,
            }),
            searchParams: (text) => {
                mixinFuncs.setQueryParams({ name: text });
                return { name: text };
            },
            submitOnChanged: true,
        },
        {
            key: 'categoryId',
            placeholder: translate.formatMessage(commonMessage.category),
            type: FieldTypes.AUTOCOMPLETE,
            apiConfig: apiConfig.category.autocomplete,
            mappingOptions: (item) => ({
                value: item.id,
                label: item.name,
            }),
            searchParams: (text) => ({ name: text }),
            submitOnChanged: true,
        },
        ...(profile?.kind == GROUP_KIND_ADMIN
            ? [
                {
                    key: 'status',
                    placeholder: translate.formatMessage(commonMessage.status),
                    type: FieldTypes.SELECT,
                    options: statusValue,
                    submitOnChanged: true,
                },
            ]
            : []),
    ];
    return (
        <PageWrapper routes={[{ breadcrumbName: translate.formatMessage(commonMessage.lectureLibrary) }]}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                actionBar={mixinFuncs.hasPermission([apiConfig.lectureLibrary.create.permissionCode]) && profile?.kind == GROUP_KIND_PUBLISHER ? mixinFuncs.renderActionBar() : null}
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

export default LectureLibraryListPage;
