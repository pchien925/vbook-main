import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import { Button } from 'antd';
import React, { useState } from 'react';
import BaseTable from '@components/common/table/BaseTable';
import { UserOutlined, DeleteOutlined, EditOutlined, ShareAltOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { AppConstants, DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import PageWrapper from '@components/common/layout/PageWrapper';
import ListPage from '@components/common/layout/ListPage';
import useTranslate from '@hooks/useTranslate';
import AvatarField from '@components/common/form/AvatarField';
import { commonMessage } from '@locales/intl';
import { useLocation, useNavigate } from 'react-router-dom';
import { FieldTypes } from '@constants/formConfig';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import TextField from '@components/common/form/TextField';
import useDisclosure from '@hooks/useDisclosure';
import DetailPublisherModal from './DetailPublisherModel';
import errorCodes from '@constants/errorCode';
import { showErrorMessage } from '@services/notifyService';
import useAuth from '@hooks/useAuth';
import routes from './routes';
import Link from 'antd/es/typography/Link';

const PublisherListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const location = useLocation();
    const navigate = useNavigate();
    const [openedModal, handlersModal] = useDisclosure(false);
    const [detail, setDetail] = useState({});
    const { isEnableLoginSSO } = useAuth();

    const { data, mixinFuncs, queryFilter, loading, setLoading, pagination } = useListBase({
        apiConfig: apiConfig.publisher,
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
            funcs.additionalActionColumnButtons = (dataRow) => ({
                lectureLibrary: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.lectureLibrary.getList.permissionCode]);
                    return (
                        <BaseTooltip title={'Thư viện video'}>
                            <Button
                                type="link"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(routes.publisherLectureLibraryPage.path.replace(':id', record.id) + `?accountId=${record.id}`);
                                }}
                                disabled={!hasPerm}
                                style={{ padding: 0 }}
                            >
                                <VideoCameraOutlined style={{ color: !hasPerm ? 'gray' : 'blue' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },

                shareSubject: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.subject.getList.permissionCode]);
                    return (
                        <BaseTooltip title={'Khóa học được chia sẻ'}>
                            <Button
                                type="link"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(routes.publisherShareSubjectListPage.path.replace(':id', record.id) + `?accountId=${record.id}`);
                                }}
                                disabled={!hasPerm}
                                style={{ padding: 0 }}
                            >
                                <ShareAltOutlined style={{ color: !hasPerm ? 'gray' : 'blue' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },

                deletePublisher: (record) => {
                    const hasPerm = funcs.hasPermission([apiConfig.publisher.delete.permissionCode]);
                    return (
                        <BaseTooltip type="delete" objectName={translate.formatMessage(commonMessage.publisher)}>
                            <Button
                                type="link"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    mixinFuncs.showDeleteItemConfirm(record.id);
                                }}
                                disabled={!hasPerm || isEnableLoginSSO}
                                style={{ padding: 0 }}
                            >
                                <DeleteOutlined style={{ color: !hasPerm || isEnableLoginSSO ? 'gray' : 'red' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
                editPublisher: (dataRow) => {
                    const hasPerm = funcs.hasPermission([apiConfig.publisher.update.permissionCode]);
                    return (
                        <BaseTooltip type="edit" objectName={translate.formatMessage(commonMessage.publisher)}>
                            <Button
                                type="link"
                                style={{ padding: 0, verticalAlign: 'middle', marginBottom: '7px' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(mixinFuncs.getItemDetailLink(dataRow), {
                                        state: { action: 'edit', prevPath: location.pathname },
                                    });
                                }}
                                disabled={!hasPerm || isEnableLoginSSO}
                            >
                                <EditOutlined style={{ color: !hasPerm || isEnableLoginSSO ? '#ccc' : '#428ef6' }} />
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
            funcs.handleDeleteItemError = (err) => {
                if (!err?.response?.data?.result) {
                    const errorCode = err?.response?.data?.code;
                    if (errorCode && errorCodes[errorCode]) {
                        showErrorMessage(errorCodes[errorCode]);
                        setLoading(false);
                    } else {
                        mixinFuncs.handleShowErrorMessage(err, showErrorMessage);
                        setLoading(false);
                    }
                }
            };
        },
    });
    const columns = [
        {
            title: '#',
            dataIndex: ['account', 'avatarPath'],
            align: 'center',
            width: 100,
            render: (avatar) => {
                return (
                    <AvatarField
                        size="large"
                        icon={<UserOutlined />}
                        src={avatar ? `${AppConstants.contentRootUrl}${avatar}` : null}
                    />
                );
            },
        },
        { 
            title: translate.formatMessage(commonMessage.fullName), 
            dataIndex: ['account', 'fullName'],
            render: (name, record) =>
                mixinFuncs.hasPermission([apiConfig.subject.getList.permissionCode]) ? (
                    <Link
                        style={{ display: 'flex' }}
                        onClick={() =>
                            navigate(
                                routes.publisherSubjectListPage.path.replace(':id', record.id) + `?authorId=${record.id}`,
                            )
                        }
                    >
                        {name}
                    </Link>
                ) : (
                    name
                ),  
        },
        { title: translate.formatMessage(commonMessage.username), dataIndex: ['account', 'username'], width: 240 },
        {
            title: translate.formatMessage(commonMessage.email),
            dataIndex: ['account', 'email'],
            width: '240px',
        },
        {
            title: translate.formatMessage(commonMessage.phone),
            dataIndex: ['account', 'phone'],
            width: '200px',
        },
        mixinFuncs.renderActionColumn(
            {
                lectureLibrary: true,
                shareSubject: true,
                editPublisher: true,
                deletePublisher: true,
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

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
                actionBar={mixinFuncs.renderActionBar()}
                baseTable={
                    <BaseTable
                        onChange={mixinFuncs.changePagination}
                        onRow={(record, rowIndex) => ({
                            onClick: (e, dataRow) => {
                                e.stopPropagation();
                                setDetail(record);
                                handlersModal.open();
                            },
                        })}
                        columns={columns}
                        dataSource={data}
                        loading={loading}
                        rowKey={(record) => record.id}
                        pagination={pagination}
                    />
                }
            />
            <DetailPublisherModal open={openedModal} onCancel={() => handlersModal.close()} dataDetail={detail} />
        </PageWrapper>
    );
};

export default PublisherListPage;