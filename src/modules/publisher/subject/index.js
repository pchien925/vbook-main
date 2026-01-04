import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import { Button, Modal } from 'antd';
import React, { useState } from 'react';
import BaseTable from '@components/common/table/BaseTable';
import { UserOutlined, DeleteOutlined, LockOutlined, UnlockOutlined, HistoryOutlined } from '@ant-design/icons';
import { AppConstants, commonStatus, DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE, GROUP_KIND_ADMIN, STATUS_ACTIVE, STATUS_DELETE, STATUS_INACTIVE } from '@constants';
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
import { subjectStatusOptions } from '@constants/masterData';
import { useNavigate, useParams } from 'react-router-dom';
import useFetch from '@hooks/useFetch';
import useDisclosure from '@hooks/useDisclosure';
import ChangeStatusSubjectModal from '@modules/subject/ChangeStatusSubjectModal';
import routes from '../routes';
import useAuth from '@hooks/useAuth';
import defaultBookAvatar from '@assets/images/default-ava-book.jpg';

const PublisherSubjectListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();
    const { id } = useParams();
    const { profile } = useAuth();

    const statusValue = translate.formatKeys(subjectStatusOptions, ['label']);
    const [selectedSubjectId, setSelectedSubjectId] = useState();
    const [openChangeStatusModal, handlerChangeStatusModal] = useDisclosure();

    const { execute: executeChangeStatus } = useFetch(apiConfig.subject.changeStatus, {
        immediate: false,
    });
    const confirmChangeStatus = (id, newStatus, note) => {
        executeChangeStatus({
            data: { id, newStatus, note },
            onCompleted: (response) => {
                if (response.result) {
                    newStatus === STATUS_INACTIVE ? showSucsessMessage('Khóa Khóa học thành công') : showSucsessMessage('Mở khóa Khóa học thành công');
                    mixinFuncs.getList();
                }
            },
            onError: () => showErrorMessage('Cập nhật trạng thái thất bại'),
        });
    };
    const handleChangeStatus = (record) => {
        if (record.status === STATUS_ACTIVE) {
            setSelectedSubjectId(record.id);
            handlerChangeStatusModal.open();
        } else {
            Modal.confirm({
                title: 'Bạn có chắc chắn muốn mở khóa Khóa học này?',
                okText: 'Có',
                cancelText: 'Không',
                onOk: () => confirmChangeStatus(record.id, STATUS_ACTIVE),
            });
        }
    };

    const handleViewSubjectHistory = (subjectId) => {
        navigate(routes.publisherSubjectHistoryPage.path.replace(':publisherId', id).replace(':subjectId', subjectId) + `?authorId=${id}&subjectId=${subjectId}`);
    };


    const { data, mixinFuncs, queryFilter, loading, pagination, setLoading, serializeParams } = useListBase({
        apiConfig: {
            getList: apiConfig.subject.getList,
            delete: apiConfig.subject.delete,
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
            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ authorId: id, ...params });
            };
            funcs.changeFilter = (filter) => {
                mixinFuncs.setQueryParams(
                    serializeParams({
                        authorId: id,
                        ...filter,
                    }),
                );
            };
            funcs.handleDeleteItemError = (error) => {
                if (error.response?.data?.code === 'ERROR-COURSE-ERROR-0001') {
                    showErrorMessage('Khóa học đã được liên kết với khóa học');
                    setLoading(false);
                } else {
                    showErrorMessage(error?.response?.data?.message);
                    setLoading(false);
                }
            };

            funcs.additionalActionColumnButtons = () => ({
                viewSubjectHistory: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subjectHistory.getList.permissionCode]);
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.viewSubjectHistory)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewSubjectHistory(record.id);
                                }}
                                disabled={!hasPerm}
                            >
                                <HistoryOutlined style={{ color: hasPerm ? undefined : 'gray' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                changeStatus: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.update.permissionCode]);
                    const disable = record.status !== commonStatus.ACTIVE && record.status !== commonStatus.INACTIVE;
                    return (
                        <BaseTooltip title={record?.status === commonStatus.ACTIVE ? 'Khóa Khóa học' : 'Mở khóa Khóa học'}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeStatus(record);
                                }}
                                disabled={!hasPerm || disable}
                            >
                                {record.status === commonStatus.ACTIVE ? <LockOutlined style={{ color: 'red' }} /> : <UnlockOutlined />}
                            </Button>
                        </BaseTooltip>
                    );
                },
                deleteName: ({ id }) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.delete.permissionCode]);
                    return (
                        <BaseTooltip type="delete" objectName={translate.formatMessage(commonMessage.subject)}>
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
            dataIndex: 'avatarPath',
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
            dataIndex: 'name',
        },
        {
            title: translate.formatMessage(commonMessage.category),
            width: 120,
            dataIndex: ['category', 'name'],
            align: 'center',
        },
        {
            title: translate.formatMessage(commonMessage.subjectCode),
            dataIndex: 'code',
            width: 140,
            align: 'center',
        },
        {
            title: translate.formatMessage(commonMessage.createdDate),
            dataIndex: 'createdDate',
            render: (createdDate) => {
                const modifiedDate = convertStringToDateTime(createdDate, DEFAULT_FORMAT, DEFAULT_FORMAT).add(
                    7,
                    'hour',
                );
                const modifiedDateTimeString = convertDateTimeToString(modifiedDate, DEFAULT_FORMAT);
                return (
                    <div style={{ padding: '0 4px', fontSize: 14, whiteSpace: 'nowrap' }}>{modifiedDateTimeString}</div>
                );
            },
            width: 200,
            align: 'center',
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
        mixinFuncs.renderActionColumn(
            {
                viewSubjectHistory: true,
                changeStatus: true,
                deleteName: true,
            },
            { width: '120px' },
        ),
    ];

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.subjectName),
            colSpan: 6,
        },
        {
            key: 'status',
            placeholder: translate.formatMessage(commonMessage.status),
            type: FieldTypes.SELECT,
            options: [
                ...statusValue,
                ...(profile?.kind == GROUP_KIND_ADMIN ? [{ label: 'Đã xóa', value: STATUS_DELETE }] : []),
            ],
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
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({
                    fields: searchFields,
                    initialValues: { authorId: id, ...queryFilter },
                })}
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
            <ChangeStatusSubjectModal
                open={openChangeStatusModal}
                close={handlerChangeStatusModal.close}
                title="Xác nhận khóa"
                onSubmit={(note) => {
                    confirmChangeStatus(selectedSubjectId, STATUS_INACTIVE, note);
                    handlerChangeStatusModal.close();
                }}
            />
        </PageWrapper>
    );
};

export default PublisherSubjectListPage;
