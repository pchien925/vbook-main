import ListPage from '@components/common/layout/ListPage';
import React, { useState } from 'react';
import PageWrapper from '@components/common/layout/PageWrapper';
import {
    AppConstants,
    commonStatus,
    DEFAULT_FORMAT,
    DEFAULT_TABLE_ITEM_SIZE,
    GROUP_KIND_ADMIN,
    GROUP_KIND_PUBLISHER,
    STATUS_ACTIVE,
    STATUS_DELETE,
    STATUS_INACTIVE,
    STATUS_REQUIRED,
} from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import BaseTable from '@components/common/table/BaseTable';
import {
    TeamOutlined,
    UserOutlined,
    DeleteOutlined,
    EditOutlined,
    HistoryOutlined,
    LockOutlined,
    UnlockOutlined,
} from '@ant-design/icons';
import { Button, Modal } from 'antd';
import { useNavigate } from 'react-router-dom';
import { convertUtcToLocalTime, orderNumber } from '@utils';
import routes from './routes';
import { subjectStatusOptions } from '@constants/masterData';
import { FieldTypes } from '@constants/formConfig';
import { commonMessage } from '@locales/intl';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import AvatarField from '@components/common/form/AvatarField';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import useFetch from '@hooks/useFetch';
import useAuth from '@hooks/useAuth';
import useDisclosure from '@hooks/useDisclosure';
import defaultBookAvatar from '@assets/images/default-ava-book.jpg';
import ReasonModal from '@components/common/form/Modal/ReasonModal';

const SubjectListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();
    const { profile } = useAuth();
    const statusValue = translate.formatKeys(subjectStatusOptions, ['label']);

    const [openedReasonModal, { open: openReasonModal, close: closeReasonModal }] = useDisclosure(false);
    const [selectedSubjectId, setSelectedSubjectId] = useState(null);

    const { execute: executeChangeStatus, loading: loadingChangeStatus } = useFetch(apiConfig.subject.changeStatus, {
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
            openReasonModal();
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
        navigate(routes.subjectHistoryListPage.path.replace(':id', subjectId));
    };

    const { data, mixinFuncs, queryFilter, loading, pagination, changePagination, setLoading , serializeParams } = useListBase({
        apiConfig: {
            getList: profile?.kind == GROUP_KIND_PUBLISHER ? apiConfig.subject.owner : apiConfig.subject.getList,
            delete: apiConfig.subject.delete,
            create: apiConfig.subject.create,
            update: apiConfig.subject.update,
            getById: apiConfig.subject.getById,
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

            funcs.additionalActionColumnButtons = () => ({
                changeStatus: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.update.permissionCode]);
                    const disable = record.status !== commonStatus.ACTIVE && record.status !== commonStatus.INACTIVE;
                    const isDeleted = record.status === STATUS_DELETE;
                    return (
                        <BaseTooltip title={record?.status === commonStatus.ACTIVE ? 'Khóa Khóa học' : 'Mở khóa Khóa học'}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeStatus(record);
                                }}
                                disabled={!hasPerm || disable || isDeleted}
                            >
                                {record.status === commonStatus.ACTIVE ? <LockOutlined style={{ color: 'red' }} /> : <UnlockOutlined />}
                            </Button>
                        </BaseTooltip>
                    );
                },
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
                user: ({ id, name, status, isFree }) => {
                    const hasPerm = funcs.hasPermission([apiConfig.accountBook.getList.permissionCode]);
                    const isDeleted = status === STATUS_DELETE;
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.subjectAccount)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(
                                        routes.accountBookListPage.path +
                                            `?subjectId=${id}&subjectName=${name}&isFree=${isFree}`,
                                    );
                                }}
                                disabled={!hasPerm || isDeleted}
                            >
                                <TeamOutlined style={{ color: !hasPerm || isDeleted ? 'gray' : undefined }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                editSubject: (dataRow) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.update.permissionCode]);
                    const disable = dataRow.canModify !== 1 || dataRow.status === STATUS_REQUIRED;
                    const isDeleted = dataRow.status === STATUS_DELETE;
                    return (
                        <BaseTooltip type="edit" objectName={translate.formatMessage(commonMessage.subject)}>
                            <Button
                                type="link"
                                style={{ padding: 0, verticalAlign: 'middle', marginBottom: '7px' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(mixinFuncs.getItemDetailLink(dataRow), {
                                        state: { action: 'edit', prevPath: location.pathname },
                                    });
                                }}
                                disabled={!hasPerm || disable || isDeleted}
                            >
                                <EditOutlined style={{ color: !hasPerm || disable || isDeleted ? '#ccc' : '#428ef6' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                deleteSubject: (dataRow) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.delete.permissionCode]);
                    const isDeleted = dataRow.status === STATUS_DELETE;
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.deleteSubjectName)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    mixinFuncs.showDeleteItemConfirm(dataRow.id);
                                }}
                                disabled={!hasPerm || isDeleted}
                            >
                                <DeleteOutlined style={{ color: !hasPerm || isDeleted ? 'gray' : 'red' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
        },
    });

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.subjectName),
            colSpan: 6,
        },
        ...(profile?.kind == GROUP_KIND_ADMIN
            ? [
                {
                    key: 'authorId',
                    placeholder: translate.formatMessage(commonMessage.authorFullname),
                    type: FieldTypes.AUTOCOMPLETE,
                    apiConfig: apiConfig.publisher.autocomplete,
                    mappingOptions: (item) => ({
                        value: item.id,
                        label: item.account.fullName,
                    }),
                    searchParams: (text) => ({ fullName: text }),
                    submitOnChanged: true,
                },
            ]
            : []),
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
            render: (name, record) => {
                return mixinFuncs.hasPermission([apiConfig.lecture.getBySubject.permissionCode]) ? (
                    <Button type="link" onClick={() => navigate(`./lecture/${record.id}?subjectName=${record.name}`)} style={{ padding: 0 }}>
                        {name}
                    </Button>
                ) : (
                    <div>{name}</div>
                );
            },
        },
        {
            title: translate.formatMessage(commonMessage.category),
            width: 240,
            dataIndex: ['category', 'name'],
        },
        {
            title: translate.formatMessage(commonMessage.subjectCode),
            dataIndex: 'code',
            width: 140,
        },
        +profile?.kind !== GROUP_KIND_PUBLISHER && {
            title: translate.formatMessage(commonMessage.authorFullname),
            dataIndex: ['author', 'fullName'],
            width: 200,
        },
        {
            title: translate.formatMessage(commonMessage.createdDate),
            dataIndex: 'createdDate',
            width: 200,
            render(value) {
                return convertUtcToLocalTime(value, DEFAULT_FORMAT, DEFAULT_FORMAT);
            },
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
                user: true,
                viewSubjectHistory: true,
                changeStatus: profile?.kind == GROUP_KIND_ADMIN,
                editSubject: profile?.kind == GROUP_KIND_PUBLISHER,
                deleteSubject: true,
            },
            { width: '180px' },
        ),
    ];

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: { ...queryFilter } })}
                actionBar={profile?.kind == GROUP_KIND_PUBLISHER && mixinFuncs.renderActionBar()}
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
            <ReasonModal
                open={openedReasonModal}
                close={closeReasonModal}
                title="Lý do"
                onSubmit={(note) => {
                    confirmChangeStatus(selectedSubjectId, STATUS_INACTIVE, note);
                    closeReasonModal();
                }}
                isSubmitting={loadingChangeStatus}
            />
        </PageWrapper>
    );
};

export default SubjectListPage;
