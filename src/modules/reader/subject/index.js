import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import { Button } from 'antd';
import React from 'react';
import BaseTable from '@components/common/table/BaseTable';
import { UserOutlined, DeleteOutlined } from '@ant-design/icons';
import { AppConstants, commonStatus, DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import PageWrapper from '@components/common/layout/PageWrapper';
import ListPage from '@components/common/layout/ListPage';
import useTranslate from '@hooks/useTranslate';
import AvatarField from '@components/common/form/AvatarField';
import { commonMessage } from '@locales/intl';
import { FieldTypes } from '@constants/formConfig';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import { orderNumber } from '@utils';
import { convertDateTimeToString, convertStringToDateTime } from '@utils/dayHelper';
import { statusOptions } from '@constants/masterData';
import { useParams } from 'react-router-dom';
import useQueryParams from '@hooks/useQueryParams';
import defaultBookAvatar from '@assets/images/default-ava-book.jpg';

const ReaderSubjectListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const { id } = useParams();
    const { params } = useQueryParams();

    const readerName = params.get('readerName');
    const statusValue = translate.formatKeys(statusOptions, ['label']);

    const { data, mixinFuncs, queryFilter, loading, pagination } = useListBase({
        apiConfig: {
            getList: apiConfig.accountBook.getList,
            delete: apiConfig.accountBook.delete,
        },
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
            
            const originalPrepareGetListParams = funcs.prepareGetListParams;
            funcs.prepareGetListParams = (filter) => {
                const params = originalPrepareGetListParams(filter);

                return {
                    ...params,
                    accountId: id,
                };
            };

            const changeFilter = funcs.changeFilter;
            funcs.changeFilter = (filter) => {
                const cloneFilter = { ...queryFilter, ...filter };
                changeFilter({ publisherId: queryFilter.publisherId, publisherName: queryFilter.publisherName, ...cloneFilter });
            };

            funcs.additionalActionColumnButtons = () => ({
                deleteName: ({ id }) => {
                    const hasPerm = funcs.hasPermission([apiConfig.accountBook.delete.permissionCode]);
                    return (
                        <BaseTooltip type="delete" objectName={translate.formatMessage(commonMessage.linkSubject)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    mixinFuncs.showDeleteItemConfirm(id);
                                }}
                                disabled={!hasPerm}
                            >
                                <DeleteOutlined style={{ color: !hasPerm ? 'gray' : 'red' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
        },
    });
    
    const columns = [
        {
            title: '#',
            dataIndex: 'index',
            key: 'id',
            render: (text, record, index) => {
                return orderNumber(pagination, index);
            },
            width: 50,
        },
        {
            title: 'Avatar',
            dataIndex: ['subject', 'avatarPath'],
            align: 'center',
            width: 100,
            render: (avatar) => {
                return (
                    <AvatarField
                        size="large"
                        icon={<UserOutlined />}
                        src={avatar ? `${AppConstants.contentRootUrl}${avatar}` : defaultBookAvatar}
                        styles={{ borderRadius: 3, width: 66, boxShadow: "0 0 0 0.5px #eeeeee" }}
                    />
                );
            },
        },
        {
            title: translate.formatMessage(commonMessage.subjectName),
            dataIndex: ['subject', 'name'],
        },
        {
            title: translate.formatMessage(commonMessage.category),
            width: 120,
            dataIndex: ['subject', 'category', 'name'],
        },
        {
            title: translate.formatMessage(commonMessage.subjectCode),
            dataIndex: ['subject', 'code'],
            width: 140,
            align: 'center',
        },
        {
            title: translate.formatMessage(commonMessage.authorFullname),
            dataIndex: ['subject', 'author', 'fullName'],
            width: 180,
            align: 'center',
        },
        // {
        //     title: translate.formatMessage(commonMessage.createdDate),
        //     dataIndex: ['subject', 'createdDate'],
        //     render: (createdDate) => {
        //         const modifiedDate = convertStringToDateTime(createdDate, DEFAULT_FORMAT, DEFAULT_FORMAT).add(
        //             7,
        //             'hour',
        //         );
        //         const modifiedDateTimeString = convertDateTimeToString(modifiedDate, DEFAULT_FORMAT);
        //         return (
        //             <div style={{ padding: '0 4px', fontSize: 14, whiteSpace: 'nowrap' }}>{modifiedDateTimeString}</div>
        //         );
        //     },
        //     width: 200,
        //     align: 'center',
        // },
        mixinFuncs.renderStatusColumn({ width: '100px', dataIndex: ['subject', 'status'] }),
        mixinFuncs.renderActionColumn(
            {
                deleteName: true,
            },
            { width: '120px' },
        ),
    ];

    const searchFields = [
        {
            key: ['name'],
            placeholder: translate.formatMessage(commonMessage.subjectName),
            colSpan: 6,
        },
        {
            key: 'status',
            placeholder: translate.formatMessage(commonMessage.status),
            type: FieldTypes.SELECT,
            options: statusValue,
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
    ];

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate, readerName)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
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

export default ReaderSubjectListPage;
