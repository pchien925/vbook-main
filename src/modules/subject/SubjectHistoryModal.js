import React, { useEffect, useState } from 'react';
import { Modal } from 'antd';
import useListBase from '@hooks/useListBase';
import apiConfig from '@constants/apiConfig';
import { DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE, SORT_DATE_DESC } from '@constants';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { convertUtcToLocalTime } from '@utils';
import ListPage from '@components/common/layout/ListPage';
import BaseTable from '@components/common/table/BaseTable';
import { CloseOutlined } from '@ant-design/icons';


const SubjectHistoryModal = ({ open, onCancel, subjectId }) => {
    const translate = useTranslate();

    const [localParams, setLocalParams] = useState({
        page: 1,
        size: DEFAULT_TABLE_ITEM_SIZE,
    });

    const { data, mixinFuncs, loading, pagination } = useListBase({
        apiConfig: {
            getList: apiConfig.subjectHistory.getList,
            getById: apiConfig.subjectHistory.getById,
        },
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(commonMessage.subjectHistory)?.toLowerCase(),
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    return {
                        data: response.data.content,
                        total: response.data.totalElements,
                    };
                }
                return { data: [], total: 0 };
            };

            funcs.getList = () => {
                const params = {
                    page: localParams.page - 1,
                    size: localParams.size,
                    subjectId,
                    sortDate: SORT_DATE_DESC,
                };
                funcs.handleFetchList(params, true);
            };

            funcs.changePagination = (newPagination) => {
                setLocalParams(prev => ({ ...prev, page: newPagination.current }));
            };
        },
        lazy: true,
    });

    useEffect(() => {
        if (open) {
            setLocalParams(prev => ({ ...prev, page: 1 }));
        }
    }, [open]);

    useEffect(() => {
        if (open) {
            mixinFuncs.getList();
        }
    }, [localParams]); 

    const columns = [
        {
            title: translate.formatMessage(commonMessage.createdDate),
            width: 180,
            dataIndex: 'createdDate',
            render: (createdDate) => {
                const createdDateLocal = convertUtcToLocalTime(createdDate, DEFAULT_FORMAT, DEFAULT_FORMAT);
                return <div>{createdDateLocal}</div>;
            },
        },
        {
            title: translate.formatMessage(commonMessage.note),
            dataIndex: 'note',
            width: 600,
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

    const tablePagination = {
        ...pagination,
        current: localParams.page,
    };

    return (
        <Modal
            title={'Lịch sử thay đổi'}
            open={open}
            onCancel={onCancel}
            footer={null}
            closeIcon={null}
            width={1200}
            destroyOnClose
        >
            <CloseOutlined
                onClick={onCancel}
                style={{
                    fontSize: '24px',
                    color: 'red',
                    height: '36px',
                    width: '36px',
                    position: 'absolute',
                    top: '14px',
                    right: '14px',
                    cursor: 'pointer',
                    zIndex: 1000,
                    background: 'rgba(255, 255, 255, 0.8)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px',
                }}
            />
            <ListPage
                baseTable={
                    <BaseTable
                        onChange={mixinFuncs.changePagination}
                        pagination={tablePagination}
                        loading={loading}
                        dataSource={data}
                        columns={columns}
                    />
                }
            />
        </Modal>
    );
};

export default SubjectHistoryModal;