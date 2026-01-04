import ListPage from '@components/common/layout/ListPage';
import React, { useState } from 'react';
import PageWrapper from '@components/common/layout/PageWrapper';
import {
    AppConstants,
    DEFAULT_FORMAT,
    DEFAULT_TABLE_ITEM_SIZE,
    GROUP_KIND_ADMIN,
    GROUP_KIND_PUBLISHER,
    STATUS_ACTIVE,
    STATUS_REJECTED,
} from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import BaseTable from '@components/common/table/BaseTable';
import {
    CloseOutlined,
    UserOutlined,
    DeleteOutlined,
    CheckOutlined,
} from '@ant-design/icons';
import { Button, Modal } from 'antd';
import { convertUtcToLocalTime, orderNumber } from '@utils';
import { FieldTypes } from '@constants/formConfig';
import { commonMessage } from '@locales/intl';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import AvatarField from '@components/common/form/AvatarField';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import useAuth from '@hooks/useAuth';
import useFetch from '@hooks/useFetch';
import ChangeStatusSubjectModal from './ChangeStatusSubjectModal';
import useDisclosure from '@hooks/useDisclosure';
import { useNavigate } from 'react-router-dom';
import routes from './routes';
import defaultBookAvatar from '@assets/images/default-ava-book.jpg';

const RequiredSubjectListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();
    const { profile } = useAuth();
    const [openedRejectSubjectModal, handlerRejectSubjectModal] = useDisclosure(false);
    const [selectedSubjectId, setSelectedSubjectId] = useState(null);

    const { execute: executeChangeStatus, loading: loadingChangeStatus } = useFetch(apiConfig.subject.changeStatus, {
        immediate: false,
    });

    const handleChangeStatus = (id, status, note = null) => {
        if (status === STATUS_ACTIVE) {
            Modal.confirm({
                title: 'Bạn có chắc chắn muốn chấp thuận Khóa học này?',
                okText: 'Có',
                cancelText: 'Không',
                onOk: () => {
                    executeChangeStatus({
                        data: { id, newStatus: status, note },
                        onCompleted: (response) => {
                            if (response.result === true) {
                                showSucsessMessage('Chấp thuận khóa học thành công');
                                mixinFuncs.getList();
                            }
                        },
                        onError: (error) => {
                            console.log(error);
                            showErrorMessage('Cập nhật trạng thái thất bại');
                        },
                    });
                },
            });
        } else if (status === STATUS_REJECTED) {
            executeChangeStatus({
                data: { id, newStatus: status, note },
                onCompleted: (response) => {
                    if (response.result === true) {
                        showSucsessMessage('Đã từ chối khóa học');
                        mixinFuncs.getList();
                        handlerRejectSubjectModal.close(); 
                    }
                },
                onError: (error) => {
                    console.log(error);
                    showErrorMessage('Cập nhật trạng thái thất bại');
                },
            });
        }
    };

    const { data, mixinFuncs, queryFilter, loading, pagination, changePagination } = useListBase({
        apiConfig: {
            getList: apiConfig.subject.getListRequired,
            getById: apiConfig.subject.getById,
            delete: apiConfig.subject.delete,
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
                approve: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.changeStatus.permissionCode]);
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.approveSubject)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeStatus(record.id, STATUS_ACTIVE);
                                }}
                                disabled={!hasPerm}
                            >
                                <CheckOutlined style={{ color: !hasPerm ? 'gray' : 'green' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                reject: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.changeStatus.permissionCode]);
                    return (
                        <BaseTooltip title={translate.formatMessage(commonMessage.rejectSubject)}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSubjectId(record.id);
                                    handlerRejectSubjectModal.open();
                                }}
                                disabled={!hasPerm}
                            >
                                <CloseOutlined style={{ color: !hasPerm ? 'gray' : 'red' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                deleteSubject: ({ id }) => {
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
                    <Button style={{ padding: 4 }} type='link' onClick={() => navigate(routes.requiredSubjectLectureListPage.path.replace(':subjectId', record.id) + `?subjectId=${record.id}&subjectName=${name}` )}>{name}</Button>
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
        profile?.kind !== GROUP_KIND_PUBLISHER && {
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
                deleteSubject: true,
            },
            { width: '120px' },
        ),
    ].filter(Boolean);

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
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
            <ChangeStatusSubjectModal
                open={openedRejectSubjectModal}
                close={handlerRejectSubjectModal.close}
                onSubmit={(note) => handleChangeStatus(selectedSubjectId, STATUS_REJECTED, note)}
                title="Từ chối Khóa học"
                isSubmitting={loadingChangeStatus}
            />
        </PageWrapper>
    );
};

export default RequiredSubjectListPage;