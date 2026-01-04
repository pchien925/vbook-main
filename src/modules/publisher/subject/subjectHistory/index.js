import ListPage from '@components/common/layout/ListPage';
import React from 'react';
import PageWrapper from '@components/common/layout/PageWrapper';
import {
    DEFAULT_FORMAT,
    DEFAULT_TABLE_ITEM_SIZE,
    SORT_DATE_DESC,
} from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import BaseTable from '@components/common/table/BaseTable';
import { useParams } from 'react-router-dom';
import { subjectHistoryStatusOptions } from '@constants/masterData';
import { FieldTypes } from '@constants/formConfig';
import { commonMessage } from '@locales/intl';
import { convertUtcToLocalTime, orderNumber } from '@utils';

const PublisherSubjectHistoryListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const statusValue = translate.formatKeys(subjectHistoryStatusOptions, ['label']);
    const { subjectId, publisherId } = useParams();
    const { data, mixinFuncs, queryFilter, loading, pagination, changePagination } = useListBase({
        apiConfig: {
            getList: apiConfig.subjectHistory.getList,
            getById: apiConfig.subjectHistory.getById,
        },
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName)?.toLowerCase(),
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

            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ subjectId, sortDate: SORT_DATE_DESC, ...params });
            };
        },
    });

    const searchFields = [
        {
            key: 'status',
            placeholder: translate.formatMessage(commonMessage.status),
            type: FieldTypes.SELECT,
            options: statusValue,
            submitOnChanged: true,
        },
    ];

    const columns = [
        {
            title: translate.formatMessage(commonMessage.createdDate),
            width: 200,
            dataIndex: 'createdDate',
            render: (createdDate) => {
                const createdDateLocal = convertUtcToLocalTime(createdDate, DEFAULT_FORMAT, DEFAULT_FORMAT);
                return <div>{createdDateLocal}</div>;
            },
        },
        {
            title: translate.formatMessage(commonMessage.note),
            dataIndex: 'note',
            width: 1100,
        },
        mixinFuncs.renderStatusColumn(
            { width: 150, align: 'center' },
            {
                style: {
                    display: 'inline-block',
                    width: '100%',
                    textAlign: 'center',
                    fontSize: 14,
                },
            },
        ),
    ];

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate, null, { publisherId: publisherId, subjectId: subjectId })}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: { subjectId, sortDate: SORT_DATE_DESC, ...queryFilter } })}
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

export default PublisherSubjectHistoryListPage;
