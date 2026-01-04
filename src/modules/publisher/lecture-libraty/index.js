import {
    CheckOutlined,
    DeleteOutlined,
    LockOutlined,
    UnlockOutlined,
} from '@ant-design/icons';
import ListPage from '@components/common/layout/ListPage';
import PageWrapper from '@components/common/layout/PageWrapper';
import {
    DEFAULT_TABLE_ITEM_SIZE,
    VIDEO_LOADING,
    DEFAULT_FORMAT,
    commonStatus,
    GROUP_KIND_ADMIN,
} from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { Button, Modal, Spin } from 'antd';
import React from 'react';
import { useParams } from 'react-router-dom';
import { commonMessage } from '@locales/intl';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import BaseTable from '@components/common/table/BaseTable';
import { FieldTypes } from '@constants/formConfig';
import { convertUtcToLocalTime } from '@utils';
import useQueryParams from '@hooks/useQueryParams';
import useFetch from '@hooks/useFetch';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import { lectureLibraryStatusOptions } from '@constants/masterData';
import useAuth from '@hooks/useAuth';


const PublisherLectureLibraryListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const { id } = useParams();
    const { params } = useQueryParams();
    const { profile } = useAuth();
    const publisherName = params.get('publisherName');
    const statusValue = translate.formatKeys(lectureLibraryStatusOptions, ['label']);
    const { execute: executeChangeStatus } = useFetch(apiConfig.lectureLibrary.changeStatus, {
        immediate: false,
    });

    const handleChangeStatus = (id, status) => {
        const actionText = status === commonStatus.ACTIVE ? 'mở khóa' : 'khóa';
        Modal.confirm({
            title: `Bạn có muốn ${actionText} thư viện video này không?`,
            okText: 'Đồng ý',
            cancelText: 'Hủy',
            onOk() {
                executeChangeStatus({
                    data: { id, newStatus: status },
                    onCompleted: (response) => {
                        showSucsessMessage('Cập nhật trạng thái thành công');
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

    const { data, mixinFuncs, loading, queryFilter, pagination, serializeParams } = useListBase({
        apiConfig: apiConfig.lectureLibrary,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName)?.toLowerCase(),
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
            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ accountId: id, ...params });
            };
            funcs.changeFilter = (filter) => {
                mixinFuncs.setQueryParams(
                    serializeParams({
                        publisherId: id,
                        publisherName,
                        ...filter,
                    }),
                );
            };
            funcs.additionalActionColumnButtons = () => {
                return {
                    changeStatus: ({ id, status }) => {
                        const hasPerm = funcs.hasPermission([apiConfig.lectureLibrary.changeStatus.permissionCode]);
                        return (
                            <BaseTooltip title={status === commonStatus.ACTIVE ? 'Khóa thư viện video' : 'Mở khóa thư viện video'}>
                                <Button
                                    type="link"
                                    style={{ padding: '0' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleChangeStatus(id, status === commonStatus.ACTIVE ? commonStatus.INACTIVE : commonStatus.ACTIVE);
                                    }}
                                    disabled={!hasPerm}
                                >
                                    {status === commonStatus.ACTIVE ? <LockOutlined style={{ color: 'red' }} /> : <UnlockOutlined />}
                                </Button>
                            </BaseTooltip>
                        );
                    },
                    deleteName: ({ id }) => {
                        const hasPerm = funcs.hasPermission([apiConfig.lectureLibrary.delete.permissionCode]);
                        return (
                            <BaseTooltip title={translate.formatMessage(commonMessage.deleteLectureLibrary)}>
                                <Button
                                    type="link"
                                    style={{ padding: '0' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        mixinFuncs.showDeleteItemConfirm(id);
                                    }}
                                    disabled={!hasPerm}
                                >
                                    <DeleteOutlined style={{ color: !hasPerm ? 'grey' : 'red' }} />
                                </Button>
                            </BaseTooltip>
                        );
                    },
                };
            };
        },
    });

    const columns = [
        {
            title: translate.formatMessage(commonMessage.createdDate),
            dataIndex: 'createdDate',
            width: 200,
            render(value) {
                return convertUtcToLocalTime(value, DEFAULT_FORMAT, DEFAULT_FORMAT);
            },
        },
        {
            title: translate.formatMessage(commonMessage.lectureLibraryName),
            dataIndex: 'name',
        },
        {
            dataIndex: 'state',
            render(dataRow, record) {
                if (record.kind === 1) {
                    return null;
                }

                return record.state === VIDEO_LOADING ? (
                    <Spin size="small" style={{
                        color: "yellow",
                        backgroundColor: "rgba(255, 255, 0, 0.1)",
                        borderRadius: "4px",
                    }}
                    />
                ) : (
                    <CheckOutlined style={{
                        justifyContent: "center",
                        backgroundColor: "rgb(27, 178, 27)",
                        color: "white",
                        fontSize: "11.5px",
                        width: "19px",
                        height: "19px",
                        borderRadius: "10px",
                    }}
                    />
                );
            },
            align: 'right',
            width: '10px',
        },

        {
            title: translate.formatMessage(commonMessage.Tag),
            dataIndex: 'tag',
            render(dataRow, record) {
                const tag = Array.isArray(record.tag) ? record.tag[0] : record.tag;
                return (
                    <div
                        style={{
                            width: '350px',
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {tag}
                    </div>
                );
            },
            align: 'center',
            width: '350px',
        },
        {
            title: translate.formatMessage(commonMessage.category),
            width: 120,
            dataIndex: ['category', 'name'],
            align: 'center',
        },
        mixinFuncs.renderStatusColumn({ width: 140 }),
        mixinFuncs.renderActionColumn(
            {
                changeStatus: true,
                deleteName: true,
            },
            { align: 'center', width: '120px' },
        ),
    ];

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.lectureLibraryName),
            colSpan: 6,
        },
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
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({
                    fields: searchFields,
                    initialValues: { accountId: id, ...queryFilter },
                })}
                actionBar={null}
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

export default PublisherLectureLibraryListPage;
